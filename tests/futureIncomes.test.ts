import { describe, expect, test } from 'bun:test';
import { getMonthlyProjection, mealAllowanceForDays, parseSalary } from '../src/lib/futureIncomes';

describe('Vale-refeição e salário', () => {
  test('21 dias a R$ 26,50 totalizam R$ 556,50', () => {
    expect(mealAllowanceForDays(21)).toBe(556.5);
  });
  test('19 dias a R$ 26,50 totalizam R$ 503,50', () => {
    expect(mealAllowanceForDays(19)).toBe(503.5);
  });
  test('dezembro de 2024 mantém 21 dias úteis pois 8 de dezembro é domingo', () => {
    expect(getMonthlyProjection('2024-12').eligibleDays).toBe(21);
  });
  test('dezembro inclui Imaculada Conceição em 08/12 e Natal em 25/12', () => {
    const projection = getMonthlyProjection('2026-12');
    expect(projection.holidays.map((holiday) => holiday.date)).toEqual(['2026-12-08', '2026-12-25']);
    expect(projection.holidays.find((holiday) => holiday.date === '2026-12-08')?.scope).toBe('local');
    expect(projection.holidayWeekdays).toBe(2);
    expect(projection.eligibleDays).toBe(21);
    expect(projection.mealAllowance).toBe(556.5);
  });
  test('novembro de 2024 tem 19 dias úteis com feriados nacionais', () => {
    expect(getMonthlyProjection('2024-11').eligibleDays).toBe(19);
  });
  test('feriado no domingo não desconta outro dia útil', () => {
    const projection = getMonthlyProjection('2026-11');
    expect(projection.holidayWeekdays).toBe(2);
    expect(projection.eligibleDays).toBe(19);
  });
  test('Carnaval e pontos facultativos não são descontados', () => {
    expect(getMonthlyProjection('2026-02').eligibleDays).toBe(20);
  });
  test('o salário aceita valores variáveis em formato brasileiro', () => {
    expect(parseSalary('3.250,75')).toBe(3250.75);
    expect(parseSalary('2.100,00')).toBe(2100);
    expect(parseSalary('-1')).toBeNull();
  });
});