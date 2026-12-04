import Holidays from 'date-holidays';

export const MEAL_DAILY_RATE = 26.5;
const brazilianHolidays = new Holidays('BR');

export function mealAllowanceForDays(days: number) {
  if (!Number.isInteger(days) || days < 0 || days > 31) throw new Error('Quantidade de dias inválida');
  return Math.round(days * MEAL_DAILY_RATE * 100) / 100;
}

export function monthReference(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function getMonthlyProjection(referenceMonth: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(referenceMonth)) throw new Error('Mês inválido');
  const [year, month] = referenceMonth.split('-').map(Number);
  const holidays = brazilianHolidays.getHolidays(year)
    .filter((holiday) => holiday.type === 'public' && holiday.date.startsWith(referenceMonth))
    .map((holiday) => ({ date: holiday.date.slice(0, 10), name: holiday.name, scope: 'national' as const }));
  // Include the user's local holiday without classifying it as a national holiday.
  const includedHolidays: { date: string; name: string; scope: 'national' | 'local' }[] = [...holidays];
  if (month === 12 && !includedHolidays.some((holiday) => holiday.date === `${year}-12-08`)) {
    includedHolidays.push({ date: `${year}-12-08`, name: 'Imaculada Conceição', scope: 'local' });
  }
  includedHolidays.sort((a, b) => a.date.localeCompare(b.date));
  const holidayDates = new Set(includedHolidays.map((holiday) => holiday.date));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  let weekdays = 0;
  let holidayWeekdays = 0;
  for (let day = 1; day <= daysInMonth; day++) {
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    weekdays++;
    if (holidayDates.has(`${referenceMonth}-${String(day).padStart(2, '0')}`)) holidayWeekdays++;
  }
  const eligibleDays = weekdays - holidayWeekdays;
  return { weekdays, holidayWeekdays, eligibleDays, holidays: includedHolidays, mealAllowance: mealAllowanceForDays(eligibleDays) };
}

export function parseSalary(value: string): number | null {
  const normalized = value.trim().replace(/\s/g, '').replace(/^R\$/, '');
  if (!normalized) return null;
  const amount = Number(normalized.includes(',') ? normalized.replace(/\./g, '').replace(',', '.') : normalized);
  return Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) / 100 : null;
}