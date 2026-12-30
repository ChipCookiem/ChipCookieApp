-- ChipCookie: lock down public access so customers cannot wipe or hijack data.
-- Run this in Supabase → SQL Editor (once). It does not delete menu items.

REVOKE ALL ON TABLE public.admins FROM anon, authenticated;
REVOKE ALL ON TABLE public.orders FROM anon, authenticated;
REVOKE ALL ON TABLE public.order_items FROM anon, authenticated;
REVOKE ALL ON TABLE public.menu_items FROM anon, authenticated;
REVOKE ALL ON TABLE public.reviews FROM anon, authenticated;
REVOKE ALL ON TABLE public.help_feedback FROM anon, authenticated;
REVOKE ALL ON TABLE public.schedule_rules FROM anon, authenticated;
REVOKE ALL ON TABLE public.cart_items FROM anon, authenticated;
REVOKE ALL ON TABLE public.user_push_tokens FROM anon, authenticated;
REVOKE ALL ON TABLE public.push_tokens FROM anon, authenticated;
REVOKE ALL ON TABLE public.users_view FROM anon, authenticated;
REVOKE ALL ON TABLE public.reviews_with_users FROM anon, authenticated;

-- Create payment settings before grants/policies so this file can run on a live project.
CREATE TABLE IF NOT EXISTS public.payment_settings (
  id smallint PRIMARY KEY DEFAULT 1,
  zelle text NOT NULL,
  cashapp text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT payment_settings_singleton CHECK (id = 1)
);

INSERT INTO public.payment_settings (id, zelle, cashapp)
VALUES (1, '3135028554', '$chipcookiem')
ON CONFLICT (id) DO NOTHING;

REVOKE ALL ON TABLE public.payment_settings FROM anon, authenticated;

GRANT SELECT ON TABLE public.admins TO authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.orders TO authenticated;
GRANT SELECT, INSERT ON TABLE public.order_items TO authenticated;
GRANT SELECT ON TABLE public.menu_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.menu_items TO authenticated;
GRANT SELECT ON TABLE public.reviews TO anon, authenticated;
GRANT INSERT ON TABLE public.reviews TO authenticated;
GRANT UPDATE, DELETE ON TABLE public.reviews TO authenticated;
GRANT SELECT, INSERT ON TABLE public.help_feedback TO authenticated;
GRANT UPDATE, DELETE ON TABLE public.help_feedback TO authenticated;
GRANT SELECT ON TABLE public.schedule_rules TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.schedule_rules TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.cart_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_push_tokens TO authenticated;
GRANT SELECT ON TABLE public.users_view TO authenticated;
GRANT SELECT ON TABLE public.reviews_with_users TO anon, authenticated;
GRANT SELECT ON TABLE public.payment_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON TABLE public.payment_settings TO authenticated;

CREATE OR REPLACE FUNCTION public.is_admin() RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admins a WHERE a.user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.help_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_push_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admins_select" ON public.admins;
CREATE POLICY "admins_select" ON public.admins
  FOR SELECT TO authenticated
  USING (true);

DROP POLICY IF EXISTS "orders_select" ON public.orders;
CREATE POLICY "orders_select" ON public.orders
  FOR SELECT TO authenticated
  USING ((user_id = auth.uid()) OR public.is_admin());

DROP POLICY IF EXISTS "orders_insert_own_pending" ON public.orders;
CREATE POLICY "orders_insert_own_pending" ON public.orders
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND status = 'pending'
  );

DROP POLICY IF EXISTS "orders_update_customer_cancel" ON public.orders;
CREATE POLICY "orders_update_customer_cancel" ON public.orders
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'pending')
  WITH CHECK (user_id = auth.uid() AND status = 'cancelled');

DROP POLICY IF EXISTS "orders_update_admin" ON public.orders;
CREATE POLICY "orders_update_admin" ON public.orders
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "order_items_select" ON public.order_items;
CREATE POLICY "order_items_select" ON public.order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id
        AND (o.user_id = auth.uid() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "order_items_insert_own" ON public.order_items;
CREATE POLICY "order_items_insert_own" ON public.order_items
  FOR INSERT TO authenticated
  WITH CHECK (
    quantity > 0
    AND quantity <= 100
    AND EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id
        AND o.user_id = auth.uid()
        AND o.status = 'pending'
    )
  );

DROP POLICY IF EXISTS "menu_items_select" ON public.menu_items;
CREATE POLICY "menu_items_select" ON public.menu_items
  FOR SELECT TO anon, authenticated
  USING (public.is_admin() OR COALESCE(is_deleted, false) = false);

DROP POLICY IF EXISTS "menu_items_admin_write" ON public.menu_items;
DROP POLICY IF EXISTS "menu_items_admin_insert" ON public.menu_items;
DROP POLICY IF EXISTS "menu_items_admin_update" ON public.menu_items;
DROP POLICY IF EXISTS "menu_items_admin_delete" ON public.menu_items;
CREATE POLICY "menu_items_admin_insert" ON public.menu_items
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());
CREATE POLICY "menu_items_admin_update" ON public.menu_items
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
CREATE POLICY "menu_items_admin_delete" ON public.menu_items
  FOR DELETE TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "reviews_select" ON public.reviews;
CREATE POLICY "reviews_select" ON public.reviews
  FOR SELECT TO anon, authenticated
  USING (
    lower(COALESCE(status, '')) = 'approved'
    OR public.is_admin()
    OR email = (auth.jwt() ->> 'email')
  );

DROP POLICY IF EXISTS "reviews_insert" ON public.reviews;
CREATE POLICY "reviews_insert" ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (email = (auth.jwt() ->> 'email'));

DROP POLICY IF EXISTS "reviews_admin_update" ON public.reviews;
CREATE POLICY "reviews_admin_update" ON public.reviews
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "reviews_admin_delete" ON public.reviews;
CREATE POLICY "reviews_admin_delete" ON public.reviews
  FOR DELETE TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "help_select" ON public.help_feedback;
CREATE POLICY "help_select" ON public.help_feedback
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "help_insert" ON public.help_feedback;
CREATE POLICY "help_insert" ON public.help_feedback
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "help_admin_update" ON public.help_feedback;
CREATE POLICY "help_admin_update" ON public.help_feedback
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "help_admin_delete" ON public.help_feedback;
CREATE POLICY "help_admin_delete" ON public.help_feedback
  FOR DELETE TO authenticated
  USING (public.is_admin() OR user_id = auth.uid());

DROP POLICY IF EXISTS "schedule_rules_read_all" ON public.schedule_rules;
DROP POLICY IF EXISTS "schedule_rules_admin_insert" ON public.schedule_rules;
DROP POLICY IF EXISTS "schedule_rules_admin_update" ON public.schedule_rules;
DROP POLICY IF EXISTS "schedule_rules_admin_delete" ON public.schedule_rules;
CREATE POLICY "schedule_rules_read_all" ON public.schedule_rules
  FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "schedule_rules_admin_insert" ON public.schedule_rules
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());
CREATE POLICY "schedule_rules_admin_update" ON public.schedule_rules
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
CREATE POLICY "schedule_rules_admin_delete" ON public.schedule_rules
  FOR DELETE TO authenticated
  USING (public.is_admin());

ALTER TABLE public.cart_items DROP CONSTRAINT IF EXISTS cart_items_quantity_check;
ALTER TABLE public.cart_items
  ADD CONSTRAINT cart_items_quantity_check CHECK (quantity >= 1 AND quantity <= 100);

ALTER TABLE public.orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE public.orders ADD CONSTRAINT orders_status_check
  CHECK (status = ANY (ARRAY['pending','approved','making','rejected','completed','cancelled']));

DROP POLICY IF EXISTS "images_public_read" ON storage.objects;
DROP POLICY IF EXISTS "images_admin_insert" ON storage.objects;
DROP POLICY IF EXISTS "images_admin_update" ON storage.objects;
DROP POLICY IF EXISTS "images_admin_delete" ON storage.objects;

CREATE POLICY "images_public_read" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'images');

CREATE POLICY "images_admin_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'images' AND public.is_admin());

CREATE POLICY "images_admin_update" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'images' AND public.is_admin())
  WITH CHECK (bucket_id = 'images' AND public.is_admin());

CREATE POLICY "images_admin_delete" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'images' AND public.is_admin());

CREATE OR REPLACE FUNCTION public.enforce_order_cookie_cap()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  total integer;
BEGIN
  SELECT COALESCE(SUM(quantity), 0) INTO total
  FROM public.order_items
  WHERE order_id = NEW.order_id;
  IF total > 100 THEN
    RAISE EXCEPTION 'Orders cannot exceed 100 cookies';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS order_items_cookie_cap ON public.order_items;
CREATE TRIGGER order_items_cookie_cap
  AFTER INSERT OR UPDATE ON public.order_items
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_order_cookie_cap();

-- Payment details shown at checkout. Customers may read; only admins may write.
CREATE TABLE IF NOT EXISTS public.payment_settings (
  id smallint PRIMARY KEY DEFAULT 1,
  zelle text NOT NULL,
  cashapp text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT payment_settings_singleton CHECK (id = 1)
);

INSERT INTO public.payment_settings (id, zelle, cashapp)
VALUES (1, '3135028554', '$chipcookiem')
ON CONFLICT (id) DO NOTHING;

REVOKE ALL ON TABLE public.payment_settings FROM anon, authenticated;
GRANT SELECT ON TABLE public.payment_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON TABLE public.payment_settings TO authenticated;

ALTER TABLE public.payment_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "payment_settings_select" ON public.payment_settings;
CREATE POLICY "payment_settings_select" ON public.payment_settings
  FOR SELECT TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "payment_settings_admin_insert" ON public.payment_settings;
CREATE POLICY "payment_settings_admin_insert" ON public.payment_settings
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "payment_settings_admin_update" ON public.payment_settings;
CREATE POLICY "payment_settings_admin_update" ON public.payment_settings
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
