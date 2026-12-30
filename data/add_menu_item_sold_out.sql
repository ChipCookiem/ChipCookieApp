-- ChipCookie: sold-out flag for menu items.
-- Run this in Supabase → SQL Editor (once). Existing items stay available.
-- Sold-out items stay visible to customers. Hidden items stay hidden (is_active).
-- Only admins can update menu_items (see schema-security.sql).

ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS is_sold_out boolean DEFAULT false NOT NULL;

COMMENT ON COLUMN public.menu_items.is_sold_out IS
  'When true, the item stays visible on the customer menu but cannot be added to the cart or ordered.';

CREATE OR REPLACE FUNCTION public.enforce_order_item_not_sold_out()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.menu_items m
    WHERE m.id = NEW.menu_item_id
      AND COALESCE(m.is_sold_out, false) = true
  ) THEN
    RAISE EXCEPTION 'This item is sold out';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS order_items_not_sold_out ON public.order_items;
CREATE TRIGGER order_items_not_sold_out
  BEFORE INSERT OR UPDATE ON public.order_items
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_order_item_not_sold_out();
