-- 06 — Private vendor directory (admin-vendors.html). Additive only.
-- Contacts live in app_private (not exposed by the API); the page reads them only
-- through admin_vendor_directory(), which requires a signed-in, confirmed admin
-- (same bl_is_admin() gate as the Customers page). Prices are NOT stored here:
-- the RPC computes the latest per-unit cost per product from pl_orders live, so
-- they refresh whenever an order is logged. No change to pl_vendors/pl_orders/pl_products/pl_sales.
create schema if not exists app_private;
create table if not exists app_private.bl_vendor_directory (
  slug         text primary key,
  name         text not null,
  aka          text,
  source       text not null check (source in ('mine','past','greg')),
  region       text,
  pl_vendor_id uuid references public.pl_vendors(id) on delete set null,
  contacts     jsonb not null default '[]'::jsonb,
  terms        jsonb not null default '[]'::jsonb,
  links        jsonb not null default '[]'::jsonb,
  notes        text,
  source_date  date,
  sort         int  not null default 100,
  updated_at   timestamptz not null default now()
);
alter table app_private.bl_vendor_directory enable row level security;
revoke all on app_private.bl_vendor_directory from public, anon, authenticated;

create or replace function public.admin_vendor_directory()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not app_private.bl_is_admin() then
    raise exception 'not_authorised' using errcode = '42501';
  end if;
  return jsonb_build_object('generated_at', now(), 'vendors', coalesce((
    select jsonb_agg(jsonb_build_object(
        'slug', d.slug, 'name', d.name, 'aka', d.aka, 'source', d.source, 'region', d.region,
        'contacts', d.contacts, 'terms', d.terms, 'links', d.links, 'notes', d.notes,
        'source_date', d.source_date,
        'prices_as_of', pr.as_of,
        'last_order', lo.j,
        'prices', coalesce(pr.items, '[]'::jsonb))
      order by d.sort, d.name)
    from app_private.bl_vendor_directory d
    left join lateral (
      select max(o.date) as as_of,
             (select jsonb_agg(jsonb_build_object(
                  'product', p.name, 'unit_cost', x.unit_cost, 'qty', x.qty, 'date', x.date,
                  'basis', x.basis, 'status', x.status, 'kit_price', x.kit_price, 'pl_cost', p.cost)
                order by x.date desc, p.name)
                from (
                  select distinct on (o2.product_id) o2.product_id, o2.unit_cost, o2.qty, o2.date, o2.id,
                         case when o2.note ~* ('x ?' || o2.qty || ' kits') then 'per kit'
                              when p2.name ~* '\m(tab|tabs|tablet|tablets)\M|tadalafil|telmisartan|armodafinil' then 'per tablet'
                              else 'per vial' end as basis,
                         substring(o2.note from '"status"\s*:\s*"([a-z_]+)"') as status,
                         substring(o2.note from '\$([0-9]+(?:\.[0-9]+)?)/kit') as kit_price
                    from public.pl_orders o2
                    join public.pl_products p2 on p2.id = o2.product_id
                   where o2.vendor_id = d.pl_vendor_id and p2.name !~* '^shipping'
                   order by o2.product_id, o2.date desc, o2.id desc) x
                join public.pl_products p on p.id = x.product_id) as items
        from public.pl_orders o where o.vendor_id = d.pl_vendor_id
    ) pr on d.pl_vendor_id is not null
    left join lateral (
      select jsonb_build_object('date', l.date, 'total', round(sum(l.qty * l.unit_cost), 2), 'lines', count(*)) as j
        from public.pl_orders l
       where l.vendor_id = d.pl_vendor_id
         and l.date = (select max(date) from public.pl_orders where vendor_id = d.pl_vendor_id)
       group by l.date
    ) lo on d.pl_vendor_id is not null
  ), '[]'::jsonb));
end; $$;
revoke all on function public.admin_vendor_directory() from public, anon;
grant execute on function public.admin_vendor_directory() to authenticated;

-- Contact/vendor seed data is intentionally NOT in this repo (public). It lives in a private local file
-- (/workspace/ledger/private/vendor-directory-seed.sql) and is applied directly to Supabase.
