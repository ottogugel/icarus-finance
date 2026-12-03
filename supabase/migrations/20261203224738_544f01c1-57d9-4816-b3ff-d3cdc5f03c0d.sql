DROP TABLE public.custom_holidays;
ALTER POLICY "Users can view own future incomes" ON public.future_incomes USING ((select auth.uid()) = user_id);
ALTER POLICY "Users can create own future incomes" ON public.future_incomes WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can update own future incomes" ON public.future_incomes USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can delete own future incomes" ON public.future_incomes USING ((select auth.uid()) = user_id);
ALTER PUBLICATION supabase_realtime ADD TABLE public.future_incomes;
CREATE FUNCTION public.check_availability() RETURNS timestamptz LANGUAGE sql VOLATILE SECURITY INVOKER SET search_path = '' AS $$ SELECT pg_catalog.clock_timestamp(); $$;
REVOKE ALL ON FUNCTION public.check_availability() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_availability() TO anon, authenticated, service_role;