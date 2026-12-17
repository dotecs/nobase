import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, expect, it, vi } from 'vitest';
import Layout from '@/app/(ssit)/ssit/layout';
import { Hub } from '@/components/ssit/Hub';
import { DetailPage } from '@/components/ssit/DetailPage';
import { FactsPage } from '@/components/ssit/FactsPage';
import { facts } from '@/content/ssit/facts';
import { details, factsPage, hub, notice, pages } from '@/content/ssit/pages';
import { pathFor, visible } from './content';
import { jsonLd, metadataFor, ssitSitemap } from './seo';

afterEach(() => { vi.unstubAllEnvs(); });

// 지원과 전형은 현행 모집 정보를 확인할 때까지 초안으로 둔다.
it('publishes every page except admission', () => {
  expect(pages.filter(page => page.status === 'draft').map(page => page.slug)).toEqual(['admission']);
  for (const page of pages) {
    if (page.status === 'draft') expect(page.publishedAt).toBeNull();
    else expect(page.publishedAt && page.publishedAt <= page.updated).toBe(true);
  }
});

it.each(['preview', 'production'])('gates drafts and indexing in %s', env => {
  vi.stubEnv('VERCEL_ENV', env);
  expect(ssitSitemap().map(entry => entry.url)).toEqual(
    ['', '/program', '/prepare', '/facts'].map(path => 'https://nobase911.com/ssit' + path)
  );
  for (const page of pages) {
    const draft = { ...page, status: 'draft' as const };
    expect(visible(draft)).toBe(env !== 'production');
    expect(metadataFor(draft).robots).toMatchObject({ index: false });
    const published = { ...page, status: 'published' as const };
    expect(visible(published)).toBe(true);
    expect(metadataFor(published).robots).toMatchObject({ index: env === 'production' });
  }
});

it('never links to a draft page in production', () => {
  vi.stubEnv('VERCEL_ENV', 'production');
  const views = [<Hub key="hub" />, <FactsPage key="facts" />, ...details.filter(visible).map(page => <DetailPage key={page.slug} page={page} />)];
  expect(views).toHaveLength(4);
  for (const view of views) expect(renderToStaticMarkup(view)).not.toContain('/ssit/admission');
});

it('lists each fact once, with pending rows in their own group', () => {
  const html = renderToStaticMarkup(<FactsPage />);
  expect([...html.matchAll(/data-fact="([^"]+)"/g)].map(m => m[1]).sort())
    .toEqual(facts.map(row => row.id).sort());
  const pending = html.split('id="pending"')[1].split('</section>')[0];
  for (const row of facts) expect(pending.includes('data-fact="' + row.id + '"')).toBe(row.status === 'pending');
});

it.each(pages)('renders readable HTML and local references for $menu', page => {
  vi.stubEnv('VERCEL_ENV', 'preview');
  const detail = details.find(item => item.slug === page.slug);
  const view = detail ? <DetailPage page={detail} /> : page === factsPage ? <FactsPage /> : <Hub />;
  const html = renderToStaticMarkup(<Layout>{view}</Layout>);
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  expect(text).toContain(notice);
  expect(text).not.toMatch(/\b(?:AI|undefined|null)\b/);
  for (const item of detail?.sections ?? (page === hub ? hub.questions : [])) {
    expect(html).toContain('<p>' + item.answer + '</p>');
  }
  const links = [...html.matchAll(/href="#(src-[^"]+)"/g)];
  if (page !== hub) expect(links.length).toBeGreaterThan(0);
  for (const [, id] of links) expect(html).toContain('id="' + id + '"');
});

it('uses unique canonical URLs, breadcrumbs and dated articles with organization credit', () => {
  const urls = new Set();
  for (const page of pages) {
    const url = 'https://nobase911.com' + pathFor(page);
    const meta = metadataFor(page);
    expect(meta.alternates?.canonical).toBe(url);
    expect(meta.openGraph).toMatchObject({ url, title: page.title, description: page.description });
    urls.add(url);
    const graph = JSON.parse(jsonLd(page))['@graph'];
    expect(graph).toHaveLength(page === hub ? 1 : 2);
    expect(graph[0]['@type']).toBe('BreadcrumbList');
    expect(graph[0].itemListElement.at(-1).item).toBe(url);
    if (page === hub) continue;
    const org = { '@type': 'Organization', name: '노베이스구조대', url: 'https://nobase911.com' };
    expect(graph[1]).toMatchObject({
      '@type': 'Article', author: org, publisher: org, dateModified: page.updated, mainEntityOfPage: url,
    });
    expect(graph[1].datePublished).toBe(page.publishedAt ?? undefined);
    expect(JSON.parse(jsonLd({ ...page, publishedAt: null }))['@graph'][1]).not.toHaveProperty('datePublished');
    const published = jsonLd({ ...page, title: '</script>', publishedAt: page.updated });
    expect(published).not.toContain('<');
    expect(JSON.parse(published)['@graph'][1].datePublished).toBe(page.updated);
  }
  expect(urls.size).toBe(5);
});
