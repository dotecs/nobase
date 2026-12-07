import type { Notices } from './content';

export function koreaToday(now = new Date()): string {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
export function upcoming(notices: Notices, today = koreaToday()) {
  const end = new Date(`${today}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 14);
  const through = end.toISOString().slice(0, 10);
  return notices.universities.flatMap(university => [
    { date: university.application.start, item: '원서접수 시작' },
    { date: university.application.end, item: '원서접수 종료' },
    { date: university.exam.date, item: '필기시험' },
    { date: university.announcement.date, item: '합격자 발표' },
  ].filter((event): event is { date: string; item: string } => !!event.date && event.date >= today && event.date < through)
    .map(event => ({ ...event, university: university.name, state: university.state, url: university.guide })))
    .sort((a, b) => a.date.localeCompare(b.date) || a.university.localeCompare(b.university, 'ko'));
}
