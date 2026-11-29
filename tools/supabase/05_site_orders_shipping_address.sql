-- Applied 2026-11-29 to project bfjydzealeethhcpdfxl.
-- Stores the fulfillment address for shipped checkout orders (Pirate Ship).
-- Not exposed on public pages; written only by service-role edge functions.
ALTER TABLE public.site_orders ADD COLUMN IF NOT EXISTS shipping_address jsonb;
COMMENT ON COLUMN public.site_orders.shipping_address IS 'Fulfillment address for shipped orders (name, line1, line2, city, state, postal_code). For Pirate Ship labels. Not exposed on public pages.';
