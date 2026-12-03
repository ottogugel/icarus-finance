import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export function useFutureIncomes(referenceMonth: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const queryKey = ['future-incomes', user?.id, referenceMonth];
  const query = useQuery({
    queryKey,
    enabled: Boolean(user),
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase.from('future_incomes').select('id, salary, reference_month')
        .eq('user_id', user.id).eq('reference_month', referenceMonth).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    if (!user) return;
    const invalidate = () => { void queryClient.invalidateQueries({ queryKey: ['future-incomes', user.id] }); };
    const channel = supabase.channel(`future-incomes-${user.id}-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'future_incomes', filter: `user_id=eq.${user.id}` }, invalidate)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'future_incomes', filter: `user_id=eq.${user.id}` }, invalidate)
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [user?.id, queryClient]);

  const saveSalary = async (salary: number) => {
    if (!user || !Number.isFinite(salary) || salary < 0) return false;
    const { data, error } = await supabase.from('future_incomes')
      .upsert({ user_id: user.id, reference_month: referenceMonth, salary }, { onConflict: 'user_id,reference_month' })
      .select('id, salary, reference_month').single();
    if (error) {
      toast.error('Não foi possível salvar o salário. Tente novamente.');
      return false;
    }
    queryClient.setQueryData(queryKey, data);
    toast.success('Salário previsto salvo!');
    return true;
  };

  return { record: query.data, loading: query.isPending, error: query.isError, retry: query.refetch, saveSalary };
}