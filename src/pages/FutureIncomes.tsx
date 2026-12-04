import { useEffect, useMemo, useState } from 'react';
import { addMonths, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarDays, ChevronLeft, ChevronRight, CircleDollarSign, Save, Utensils } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useFutureIncomes } from '@/hooks/useFutureIncomes';
import { getMonthlyProjection, MEAL_DAILY_RATE, monthReference, parseSalary } from '@/lib/futureIncomes';
import { formatCurrency } from '@/lib/finance';

export default function FutureIncomes() {
  const [month, setMonth] = useState(monthReference());
  const [salaryInput, setSalaryInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [inputError, setInputError] = useState('');
  const { record, loading, error, retry, saveSalary } = useFutureIncomes(month);
  const projection = useMemo(() => getMonthlyProjection(month), [month]);
  const [year, monthNumber] = month.split('-').map(Number);
  const selectedDate = new Date(year, monthNumber - 1, 1);

  useEffect(() => {
    setSalaryInput(record ? Number(record.salary).toFixed(2).replace('.', ',') : '');
    setInputError('');
  }, [month, record?.salary]);

  const changeMonth = (direction: number) => setMonth(monthReference(addMonths(selectedDate, direction)));
  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    const salary = parseSalary(salaryInput);
    if (salary === null) {
      setInputError('Informe um salário válido, igual ou maior que zero.');
      return;
    }
    setInputError('');
    setSaving(true);
    try { await saveSalary(salary); } finally { setSaving(false); }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-5 sm:py-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-bold sm:text-3xl">Lançamentos futuros</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" aria-label="Mês anterior" onClick={() => changeMonth(-1)} disabled={saving}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="min-w-0 flex-1 sm:w-44">
              <Label htmlFor="projection-month" className="sr-only">Mês de referência</Label>
              <Input id="projection-month" type="month" value={month} onChange={(event) => { if (/^\d{4}-(0[1-9]|1[0-2])$/.test(event.target.value)) setMonth(event.target.value); }} disabled={saving} />
            </div>
            <Button variant="outline" size="icon" aria-label="Próximo mês" onClick={() => changeMonth(1)} disabled={saving}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <section className="mb-8 flex flex-col gap-3 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-muted-foreground">
              <CalendarDays className="h-4 w-4" />
              <span className="capitalize">{format(selectedDate, 'MMMM yyyy', { locale: ptBR })}</span>
              <Badge variant="secondary">Previsto</Badge>
            </div>
            <p className="text-sm text-muted-foreground">Total previsto</p>
            <p className="break-words text-3xl font-bold text-success">{loading || error ? '—' : formatCurrency(Number(record?.salary ?? 0) + projection.mealAllowance)}</p>
          </div>
          <span className="text-sm text-muted-foreground">{!loading && !error && !record ? 'Salário ainda não definido' : 'Salário + vale-refeição'}</span>
        </section>

        {error && <div role="alert" className="mb-6 flex flex-wrap items-center gap-3 text-destructive"><span>Não foi possível carregar o salário deste mês.</span><Button variant="outline" onClick={() => void retry()}>Tentar novamente</Button></div>}

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="px-4 sm:px-6"><CardTitle className="flex items-center gap-2 text-lg"><CircleDollarSign className="h-5 w-5 text-primary" />Salário</CardTitle></CardHeader>
            <CardContent className="px-4 sm:px-6">
              {loading ? <p className="py-6 text-muted-foreground">Carregando salário...</p> : <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="salary">Salário previsto no mês</Label>
                  <Input id="salary" inputMode="decimal" placeholder="0,00" value={salaryInput} onChange={(event) => setSalaryInput(event.target.value)} aria-invalid={Boolean(inputError)} aria-describedby={inputError ? 'salary-error' : undefined} disabled={saving || error} />
                  {inputError && <p id="salary-error" className="text-sm text-destructive">{inputError}</p>}
                </div>
                <Button type="submit" className="w-full gap-2 sm:w-auto" disabled={saving || error}><Save className="h-4 w-4" />{saving ? 'Salvando...' : 'Salvar salário'}</Button>
                {record && <p className="text-sm text-muted-foreground">Salário salvo: <span className="font-medium text-foreground">{formatCurrency(Number(record.salary))}</span></p>}
              </form>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="px-4 sm:px-6"><CardTitle className="flex items-center gap-2 text-lg"><Utensils className="h-5 w-5 text-success" />Vale-refeição</CardTitle></CardHeader>
            <CardContent className="space-y-5 px-4 sm:px-6">
              <div><p className="break-words text-3xl font-bold text-success">{formatCurrency(projection.mealAllowance)}</p><p className="mt-1 text-sm text-muted-foreground">{projection.eligibleDays} dias úteis × {formatCurrency(MEAL_DAILY_RATE)}</p></div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Segunda a sexta</dt><dd className="font-medium">{projection.weekdays} dias</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Feriados em dias úteis</dt><dd className="font-medium">−{projection.holidayWeekdays} dias</dd></div>
                <div className="flex justify-between gap-3 border-t pt-2"><dt className="font-medium">Dias considerados</dt><dd className="font-semibold">{projection.eligibleDays} dias</dd></div>
              </dl>
            </CardContent>
          </Card>
        </div>

        <section className="mt-8">
          <h2 className="mb-4 text-lg font-semibold">Feriados considerados no mês</h2>
          {projection.holidays.length === 0 ? <p className="text-sm text-muted-foreground">Nenhum feriado considerado neste mês.</p> : <ul className="divide-y">
            {projection.holidays.map((holiday) => {
              const day = Number(holiday.date.slice(8, 10));
              const date = new Date(year, monthNumber - 1, day);
              const weekend = date.getDay() === 0 || date.getDay() === 6;
              return <li key={holiday.date} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-4"><span className="shrink-0 text-sm font-medium text-muted-foreground">{format(date, 'dd/MM')}</span><span className="min-w-0 text-sm font-medium">{holiday.name}{holiday.scope === 'local' && <span className="block text-xs text-muted-foreground">Feriado local</span>}</span></div><Badge variant="outline" className="w-fit shrink-0">{weekend ? 'Fim de semana' : 'Descontado'}</Badge></li>;
            })}
          </ul>}
        </section>
      </div>
    </div>
  );
}