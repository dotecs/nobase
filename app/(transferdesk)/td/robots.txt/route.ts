import { hostnameFromHost, SITE_HOSTS, TRANSFERDESK_ORIGIN } from '@/lib/transferdesk/routing';
export function GET(request: Request) {
  const host = hostnameFromHost(request.headers.get('host') || new URL(request.url).host);
  const production = process.env.VERCEL_ENV === 'production' && SITE_HOSTS.transferdesk.some(value => value === host);
  return new Response(production ? `User-agent: *\nAllow: /\nSitemap: ${TRANSFERDESK_ORIGIN}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
