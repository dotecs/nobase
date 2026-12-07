// Keep the nobase sitemap (and its Supabase query) out of this host from day one.
// The search-metadata release will add published pages and lastmod values.
export function GET() {
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>', {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
