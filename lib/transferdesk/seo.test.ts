import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { loadContent } from './content';
import { pageMetadata, hubStructuredData, guideStructuredData, glossaryStructuredData, publishedPages, serializeJsonLd } from './seo';
import { GET as robots } from '@/app/(transferdesk)/td/robots.txt/route';
import { GET as sitemap } from '@/app/(transferdesk)/td/sitemap.xml/route';
vi.mock('@/lib/supabase-middleware', () => ({ updateSession: vi.fn() }));
import { middleware } from '@/middleware';
afterEach(() => vi.unstubAllEnvs());
const data = loadContent();
const request = (host: string, path: string) => new NextRequest(`https://${host}${path}`, { headers: { host } });
describe('transferdesk discovery and indexing', () => {
  it('opens all three crawl gates only for the production deployment and canonical host', async () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    const r = request('transferdesk.net', '/');
    expect((await middleware(r)).headers.has('x-robots-tag')).toBe(false);
    expect(pageMetadata('/', '환승안내소', '소개').robots).toEqual({ index: true, follow: true });
    expect(await robots(request('transferdesk.net', '/robots.txt')).text()).toBe('User-agent: *\nAllow: /\nSitemap: https://transferdesk.net/sitemap.xml\n');
    for (const host of ['localhost:3000', 'nobase.vercel.app']) {
      expect((await middleware(request(host, '/td'))).headers.get('x-robots-tag')).toBe('noindex');
      expect(await robots(request(host, '/td/robots.txt')).text()).toContain('Disallow: /');
    }
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect((await middleware(r)).headers.get('x-robots-tag')).toBe('noindex');
    expect(pageMetadata('/', '환승안내소', '소개').robots).toEqual({ index: false, follow: true });
    expect(await robots(request('transferdesk.net', '/robots.txt')).text()).toContain('Disallow: /');
  });
  it('sitemaps published pages only even in preview; uses editorial dates', async () => {
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(publishedPages().map(p => p.path).filter(path => !path.startsWith('/univ') && !path.startsWith('/table') && path !== '/exam-subjects')).toEqual(['/', '/about', '/notices']);
    const xml = await sitemap().text();
    expect(xml).not.toMatch(/nobase911|\/td|\/guide\/|\/glossary/);
    expect(xml).toContain('<lastmod>2026-12-10</lastmod>');
    const guide = { ...data.guides[0], status: 'published' as const, updated: '2026-12-11' };
    expect(publishedPages({ ...data, guides: [guide] })).toContainEqual({ path: `/guide/${guide.slug}`, updated: '2026-12-11' });
  });
  it('emits standalone canonical, title, description and article share metadata', () => {
    const guide = data.guides[0];
    const meta = pageMetadata(`/guide/${guide.slug}`, guide.title, guide.answer, guide);
    expect(meta.alternates?.canonical).toBe(`https://transferdesk.net/guide/${guide.slug}`);
    expect(meta.title).toEqual({ absolute: `${guide.title} | 환승안내소` });
    expect(meta.openGraph).toMatchObject({ type: 'article', description: guide.answer, locale: 'ko_KR', siteName: '환승안내소' });
    expect(JSON.stringify(meta)).not.toMatch(/nobase911|\/td\//);
  });
  it('matches JSON-LD to visible article answers, author and glossary definitions', () => {
    const guide = data.guides[0];
    const graph = guideStructuredData(guide)['@graph'];
    expect(graph[0]).toMatchObject({ headline: guide.title, datePublished: guide.published, dateModified: guide.updated, author: { '@id': expect.stringContaining('#organization') } });
    expect(graph[2]).toMatchObject({ mainEntity: [{ name: guide.title, acceptedAnswer: { text: guide.answer } }] });
    const terms = glossaryStructuredData(data.glossary).hasDefinedTerm;
    expect(terms).toHaveLength(data.glossary.entries.length);
    terms.forEach((term, i) => expect(term).toMatchObject({ name: data.glossary.entries[i].term, description: data.glossary.entries[i].definition }));
    expect(hubStructuredData()['@graph'].map(n => n['@type'])).toEqual(['Organization', 'WebSite']);
  });
  it('escapes script-closing content without changing the JSON value', () => {
    const value = { text: '</script><script>alert(1)</script>' };
    const json = serializeJsonLd(value);
    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual(value);
  });
});
