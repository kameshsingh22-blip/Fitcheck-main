-- ============================================================================
-- FitCheck — Fix Profiles RLS Recursion
-- Migration: 007_fix_profiles_recursion.sql
-- Description: Creates check_is_admin helper and fixes RLS policies to prevent infinite recursion
-- ============================================================================

-- 1. Create check_is_admin helper function (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.check_is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = user_id AND is_admin = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 2. Drop the recursive policies on profiles if they exist
DROP POLICY IF EXISTS "profiles_select_admin" ON public.profiles;
DROP POLICY IF EXISTS "Admins can select all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

-- 3. Re-create profiles admin select policy using check_is_admin
CREATE POLICY "profiles_select_admin"
  ON public.profiles FOR SELECT
  USING (
    public.check_is_admin(auth.uid())
  );

-- 4. Update contact_messages policies to use check_is_admin
DROP POLICY IF EXISTS "Admins can view contact messages" ON public.contact_messages;
CREATE POLICY "Admins can view contact messages"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (
    public.check_is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "Admins can update contact messages" ON public.contact_messages;
CREATE POLICY "Admins can update contact messages"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (
    public.check_is_admin(auth.uid())
  )
  WITH CHECK (
    public.check_is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "Admins can delete contact messages" ON public.contact_messages;
CREATE POLICY "Admins can delete contact messages"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (
    public.check_is_admin(auth.uid())
  );

-- 5. Update testimonials policies to use check_is_admin
DROP POLICY IF EXISTS "Admins can select all testimonials" ON public.testimonials;
CREATE POLICY "Admins can select all testimonials"
  ON public.testimonials FOR SELECT
  TO authenticated
  USING (
    public.check_is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "Admins can update testimonials" ON public.testimonials;
CREATE POLICY "Admins can update testimonials"
  ON public.testimonials FOR UPDATE
  TO authenticated
  USING (
    public.check_is_admin(auth.uid())
  )
  WITH CHECK (
    public.check_is_admin(auth.uid())
  );

DROP POLICY IF EXISTS "Admins can delete testimonials" ON public.testimonials;
CREATE POLICY "Admins can delete testimonials"
  ON public.testimonials FOR DELETE
  TO authenticated
  USING (
    public.check_is_admin(auth.uid())
  );
