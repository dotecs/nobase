/** Values awaiting the publisher's decision live here, not in page templates. */
export const settings = {
  operator: '운영 노베이스구조대',
  contact: '',
  freeLabel: '기초부터 순서대로 배우고 싶다면 · 무료 강의 20강 보기',
  freeOperator: '노베이스구조대에서 엽니다',
};

// Vercel builds production and preview separately. Never trust a query or a cookie
// to expose drafts. Local `next start` can also test production with VERCEL_ENV.
export function isPreview(environment = process.env.VERCEL_ENV): boolean {
  return environment !== 'production';
}
export function contentVisible(status: string, preview = isPreview()): boolean {
  return status === 'published' || preview;
}
export function href(path: string, preview = isPreview()): string {
  if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Expected site path');
  return preview ? `/td${path === '/' ? '' : path.startsWith('/#') ? path.slice(1) : path}` : path;
}
export function freeHref(campaign: string): string {
  return `https://nobase911.com/free?${new URLSearchParams({ utm_source: 'transferdesk', utm_medium: 'guide', utm_campaign: campaign })}`;
}
