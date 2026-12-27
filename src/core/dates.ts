/** The local day as YYYY-MM-DD. */
export const dayKey = (date = new Date()): string => date.toLocaleDateString('en-CA');

/** "Today", "3 May" or "3 May 2025", in the person's own language and order. */
export function friendlyDay(time: number, now = new Date()): string {
  const date = new Date(time);
  if (date.toDateString() === now.toDateString()) return 'Today';
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'long',
    ...(date.getFullYear() !== now.getFullYear() && { year: 'numeric' }),
  });
}
