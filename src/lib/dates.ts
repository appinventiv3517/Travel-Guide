export type DateRange = { start: Date | null; end: Date | null };

export const emptyRange: DateRange = { start: null, end: null };

export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const sameDay = (a: Date | null, b: Date | null) =>
  !!a && !!b && startOfDay(a).getTime() === startOfDay(b).getTime();

export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);

export const addMonths = (date: Date, months: number) => new Date(date.getFullYear(), date.getMonth() + months, 1);

/** First tap sets the start, second sets the end. Tapping earlier than the start begins again. */
export function pickDay(range: DateRange, day: Date): DateRange {
  if (!range.start || range.end || day < range.start) return { start: day, end: null };
  return { start: range.start, end: day };
}

/** Weeks for a month, Monday first, with nulls padding the edges. */
export function monthGrid(month: Date): (Date | null)[][] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array<null>(lead).fill(null),
    ...Array.from({ length: count }, (_, index) => addDays(first, index)),
  ];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

export function formatRange({ start, end }: DateRange): string {
  if (!start) return '';
  const day = (date: Date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  return !end || sameDay(start, end) ? day(start) : `${day(start)} to ${day(end)}`;
}
