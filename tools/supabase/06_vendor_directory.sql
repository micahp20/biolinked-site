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

-- Seed / refresh the directory (idempotent; re-run to refresh contacts).
insert into app_private.bl_vendor_directory
  (slug,name,aka,source,region,pl_vendor_id,contacts,terms,links,notes,source_date,sort) values
('med-technovate','Med Technovate','Logged as "Indian Marketplace" in P/L','mine','India · tablets, oils, BAC water',(select id from public.pl_vendors where name='Indian Marketplace' limit 1),'[]'::jsonb,'[{"k": "Ordering", "v": "WhatsApp chat \"Med Technovate\""}, {"k": "Inbound shipping", "v": "$35 per box (2-day UPS), logged as its own line in P/L"}]'::jsonb,'[]'::jsonb,null,null,10),
('erp','Linda (ERP)','Shanghai ERP peptide Biotechnology Co','mine','China · US warehouses (Portland, Delaware)',(select id from public.pl_vendors where name='Shanghai ERP peptide Biotechnology Co' limit 1),'[{"t": "person", "label": "Contact name in P/L", "v": "Louise"}]'::jsonb,'[{"k": "Pricing basis", "v": "List prices are per kit of 10 vials (Suppliers page)"}, {"k": "US shipping", "v": "$20 standard · $65 overnight (Suppliers page)"}, {"k": "China shipping", "v": "10–20 days, quoted per order (Suppliers page)"}]'::jsonb,'[]'::jsonb,'P/L lists the contact as "Louise"; you call her Linda. Confirm which is right.',null,20),
('ella','Ella (Peptide Pole)','Ella Song · Peptide Pole / PPHK','mine','Hong Kong · broad catalog',(select id from public.pl_vendors where name='Peptide Pole' limit 1),'[{"t": "person", "label": "Contact name in P/L", "v": "Ella - Kelly"}]'::jsonb,'[{"k": "Pricing basis", "v": "Newest order (LD120012W) is logged per kit; older orders per vial"}]'::jsonb,'[]'::jsonb,null,null,30),
('zora','Zora (Zenith Jove)','Zenith Jove - Peptide','mine','Peptides · Tirzepatide up to 120 mg (Suppliers page)',(select id from public.pl_vendors where name='Zenith Jove - Peptide' limit 1),'[{"t": "person", "label": "Contact name in P/L", "v": "Zora"}]'::jsonb,'[]'::jsonb,'[]'::jsonb,'Your chat is "Zora HYBC". I matched Zora to Zenith Jove and listed HYB separately. Confirm.',null,40),
('hyb','HYB','Yura (per Suppliers page)','past','China · US warehouse option',(select id from public.pl_vendors where name='HYB' limit 1),'[]'::jsonb,'[{"k": "Pricing basis", "v": "List prices are per kit of 10 vials (Suppliers page)"}, {"k": "US shipping", "v": "0.5 kg $35 · 1 kg $45 (Suppliers page)"}, {"k": "China shipping", "v": "10–20 days, quoted per order (Suppliers page)"}]'::jsonb,'[]'::jsonb,null,null,50),
('tirion','Tirion (Uther)','Uther · Turalyon','mine','US warehouse (utherbio.com) · China catalog',(select id from public.pl_vendors where name='Uther' limit 1),'[{"t": "wa", "label": "Tirion", "v": "+1 816-793-9434"}, {"t": "tg", "label": "Turalyon", "v": "@UtherTuralyon"}, {"t": "mail", "label": "Orders under $800", "v": "uthermaxwell@gmail.com"}, {"t": "web", "label": "Website", "v": "https://utherbio.com/"}]'::jsonb,'[{"k": "US payment", "v": "Crypto only: USDT / USDC on the ETH network (Suppliers page)"}, {"k": "Order minimum", "v": "Orders under $800 go through the email above"}, {"k": "Kits", "v": "10 vials per kit · Janoshik COA"}]'::jsonb,'[]'::jsonb,'Contacts copied from the existing Suppliers page.',null,60),
('lise','Lise','Alibaba · Quanzhou Luojiang District Pengzhuo Trading Co., Ltd.','mine','China · Alibaba',(select id from public.pl_vendors where name='Lise' limit 1),'[]'::jsonb,'[{"k": "Ordering", "v": "WhatsApp chat \"Lise\""}, {"k": "Last order paid", "v": "$1,102 on 12/6 (Apple Pay) = $1,070 product + $32 Alibaba fee, free FedEx 4–5 days"}]'::jsonb,'[]'::jsonb,null,null,70),
('us-roids','US Roids',null,'past','US',(select id from public.pl_vendors where name='US Roids' limit 1),'[{"t": "person", "label": "Contact name in P/L", "v": "Henry"}, {"t": "web", "label": "Website", "v": "https://usroids.com"}]'::jsonb,'[]'::jsonb,'[]'::jsonb,null,null,200),
('laixian','Guangzhou Laixian Trading Co., Ltd.',null,'past','China · tablets & oils catalog on Suppliers page',(select id from public.pl_vendors where name='Guangzhou Laixian Trading Co.,Ltd.' limit 1),'[]'::jsonb,'[]'::jsonb,'[]'::jsonb,null,null,210),
('lunivo','Lunivo-Peptide',null,'past','China',(select id from public.pl_vendors where name='Lunivo-Peptide' limit 1),'[]'::jsonb,'[]'::jsonb,'[]'::jsonb,'Greg''s list has Luvino Peptides (Sophia), likely the same vendor. Confirm before merging the contact.',null,220),
('g-s2-wellness','S2 Wellness',null,'greg','USA wholesale · Ohio & Iowa warehouses',null,'[{"t": "wa", "label": "Shelley", "v": "+1 (614) 432-3780"}, {"t": "tg", "label": "Shelley", "v": "@swite2610"}, {"t": "wa", "label": "Stacy", "v": "+1 (319) 541-9113"}, {"t": "tg", "label": "Stacy", "v": "@alanstacy"}]'::jsonb,'[{"k": "Payment", "v": "Venmo · Cash App · Zelle · PayPal (Friends & Family) · Crypto"}, {"k": "Shipping", "v": "Ground $8; two-business-day $20 (no Saturday delivery); overnight quoted by ZIP and weight. Dispatch in 24–48 hours."}, {"k": "Kits", "v": "Full-kit and half-kit options. Ask about crypto discounts."}]'::jsonb,'[{"label": "Order form · Iowa inventory & prices", "url": "https://ezformz.net/f/s2wellnessorderform-iowawarehouse"}, {"label": "Historical price list (July 2026)", "url": "https://reta-unfiltered.com/vendor-pricing/s2-wellness-july-2026.jpeg"}, {"label": "Reta Unfiltered profile", "url": "https://reta-unfiltered.com/vendors/s2-wellness"}]'::jsonb,null,'2026-12-07',300),
('g-peptide-laboratory','Peptide Laboratory',null,'greg','China wholesale',null,'[]'::jsonb,'[]'::jsonb,'[{"label": "Reta Unfiltered profile", "url": "https://reta-unfiltered.com/vendors/peptide-lab"}]'::jsonb,'Greg''s sheet: contact, payment and shipping not published yet.','2026-12-07',310),
('g-lilipeptide','LiliPeptide',null,'greg','China wholesale',null,'[{"t": "tel", "label": "Mia Becky", "v": "+852 6556 6430"}, {"t": "tel", "label": "Mia Becky (2nd number)", "v": "+852 4457 8393"}]'::jsonb,'[{"k": "Payment", "v": "BTC · USDT · PayPal · Apple Pay · Klarna · Google Pay · bank wire"}, {"k": "Shipping", "v": "$50, varies on large orders; about 15–20 days. Expedited on request."}, {"k": "Discount", "v": "Code RUIC: 10% off crypto, 5% off other payments; free BAC water on each RUIC purchase"}]'::jsonb,'[{"label": "Reta Unfiltered profile", "url": "https://reta-unfiltered.com/vendors/lilipeptide"}]'::jsonb,null,'2026-12-07',320),
('g-wanshun','WanShun Peptide',null,'greg','China wholesale',null,'[{"t": "tel", "label": "Sophia", "v": "+852 6729 1670"}, {"t": "tel", "label": "Chloe", "v": "+852 6550 5338"}, {"t": "tel", "label": "Jessica", "v": "+852 4635 9085"}, {"t": "tel", "label": "Irene", "v": "+852 4600 7964"}, {"t": "tel", "label": "Celia", "v": "+852 4765 8944"}, {"t": "tel", "label": "Luna", "v": "+852 4601 9365"}, {"t": "tel", "label": "Vera", "v": "+852 6521 4961"}]'::jsonb,'[{"k": "Payment", "v": "BTC · USDC · USDT · ETH · bank wire · Alipay (ask)"}, {"k": "Shipping", "v": "Standard $55 first 500 g + $18 each added 500 g (10–15 days). FedEx $75 first 500 g + $18 each added 500 g (about 7 days)."}, {"k": "Discount", "v": "Code RUIC: 5% at $500, 10% at $1,000, 15% at $2,000"}]'::jsonb,'[{"label": "Reta Unfiltered profile", "url": "https://reta-unfiltered.com/vendors/wanshun"}]'::jsonb,null,'2026-12-07',330),
('g-sq-peptides','SQ Peptides',null,'greg','China wholesale',null,'[]'::jsonb,'[]'::jsonb,'[{"label": "Reta Unfiltered profile", "url": "https://reta-unfiltered.com/vendors/sq-peptides"}]'::jsonb,'Greg''s sheet: contact, payment and shipping not published; the profile only posts price-list updates.','2026-12-07',340),
('g-kerui','Kerui',null,'greg','China wholesale · US warehouse named in group buys',null,'[{"t": "text", "label": "Mia Z (WhatsApp)", "v": "+85 244722635", "warn": "Number looks short as listed in Greg''s sheet. Verify before using."}]'::jsonb,'[{"k": "Payment", "v": "BTC · USDT · USDC · ETH · bank wire"}, {"k": "Shipping", "v": "$50; free above $500; about 12–20 days"}, {"k": "Discount", "v": "Code RUIC: 5% at $500, 10% at $1,000"}, {"k": "Testing", "v": "Janoshik and Freedom Diagnostics results recognized"}]'::jsonb,'[{"label": "Reta Unfiltered profile", "url": "https://reta-unfiltered.com/vendors/kerui-china"}]'::jsonb,null,'2026-12-07',350),
('g-marvel','Marvel',null,'greg','China wholesale · US warehouse option',null,'[{"t": "tel", "label": "Kitty", "v": "+852 6705 9715"}]'::jsonb,'[{"k": "Payment", "v": "BTC · USDC · USDT · credit card · bank wire · Alibaba"}, {"k": "Shipping", "v": "From $55; about 7–20 days. US warehouse option at the China-price discount."}, {"k": "Discount", "v": "Code RUIC: 5% under $2,000, 10% at $2,000+ (crypto or wire)"}]'::jsonb,'[{"label": "Reta Unfiltered profile", "url": "https://reta-unfiltered.com/vendors/marvel-china"}]'::jsonb,null,'2026-12-07',360),
('g-mkm','MKM',null,'greg','China wholesale',null,'[{"t": "tel", "label": "Cassie", "v": "+86 176 5990 6901"}]'::jsonb,'[{"k": "Payment", "v": "BTC · USDC · USDT · bank transfer · Wise · Alibaba · Google Pay · Apple Pay · debit · Klarna · credit card"}, {"k": "Shipping", "v": "Standard $50, free above $700 (15–20 days). Expedited $70 (7–10 days)."}, {"k": "Discount", "v": "Code RUIC; 5% crypto discount listed"}]'::jsonb,'[{"label": "Reta Unfiltered profile", "url": "https://reta-unfiltered.com/vendors/mkm"}]'::jsonb,null,'2026-12-07',370),
('g-luvino','Luvino Peptides',null,'greg','China wholesale / international',null,'[{"t": "wa", "label": "Sophia", "v": "+1 (725) 265-5165"}, {"t": "tg", "label": "Sophia", "v": "@soph66777"}]'::jsonb,'[{"k": "Payment", "v": "USDT · USDC · BTC"}, {"k": "Shipping", "v": "$90; about 7–20 days. Free international express above $1,000."}, {"k": "Discount", "v": "Code RUIC; about 25% average savings vs its previous price list"}]'::jsonb,'[{"label": "Reta Unfiltered profile", "url": "https://reta-unfiltered.com/vendors/luvinosophia-cn"}]'::jsonb,'Likely the same vendor as Lunivo-Peptide in your P/L.','2026-12-07',380)
on conflict (slug) do update set
  name=excluded.name, aka=excluded.aka, source=excluded.source, region=excluded.region,
  pl_vendor_id=excluded.pl_vendor_id, contacts=excluded.contacts, terms=excluded.terms,
  links=excluded.links, notes=excluded.notes, source_date=excluded.source_date,
  sort=excluded.sort, updated_at=now();
