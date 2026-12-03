CREATE TABLE public.future_incomes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reference_month text NOT NULL,
  salary numeric NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT future_incomes_reference_month_format CHECK (reference_month ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  CONSTRAINT future_incomes_salary_nonnegative CHECK (salary >= 0),
  CONSTRAINT future_incomes_user_month_unique UNIQUE (user_id, reference_month)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.future_incomes TO authenticated;
GRANT ALL ON public.future_incomes TO service_role;
ALTER TABLE public.future_incomes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own future incomes" ON public.future_incomes FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create own future incomes" ON public.future_incomes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own future incomes" ON public.future_incomes FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own future incomes" ON public.future_incomes FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER update_future_incomes_updated_at BEFORE UPDATE ON public.future_incomes FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TABLE public.custom_holidays (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  holiday_date date NOT NULL,
  name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT custom_holidays_user_date_unique UNIQUE (user_id, holiday_date)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.custom_holidays TO authenticated;
GRANT ALL ON public.custom_holidays TO service_role;
ALTER TABLE public.custom_holidays ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own custom holidays" ON public.custom_holidays FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can create own custom holidays" ON public.custom_holidays FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own custom holidays" ON public.custom_holidays FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own custom holidays" ON public.custom_holidays FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE TRIGGER update_custom_holidays_updated_at BEFORE UPDATE ON public.custom_holidays FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();