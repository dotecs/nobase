import { canonical, publishedPages } from '@/lib/transferdesk/seo';
export const dynamic = 'force-static';
export function GET() {
  const urls = publishedPages().map(page => `<url><loc>${canonical(page.path)}</loc>${page.updated ? `<lastmod>${page.updated}</lastmod>` : ''}</url>`).join('');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
