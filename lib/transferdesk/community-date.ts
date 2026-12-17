export type ListItem = { id: number; tag: string; title: string; nickname: string | null; is_operator: boolean; created_at: string; comments: number; total: number };

const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hour12: false });
/** 오늘 쓴 글은 시각, 그 전 글은 날짜. */
export function shortDate(iso: string, now = new Date()): string {
  const date = new Date(iso), value = day.format(date), today = day.format(now);
  return value === today ? clock.format(date) : (value.slice(0, 4) === today.slice(0, 4) ? value.slice(5) : value).replace(/-/g, '.');
}
export const fullDate = (iso: string) => iso === 'infinity' ? '계속' : `${day.format(new Date(iso)).replace(/-/g, '.')} ${clock.format(new Date(iso))}`;
