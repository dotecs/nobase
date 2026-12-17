import type { Metadata } from 'next';
import { hub, pages, type Page } from '@/content/ssit/pages';
import { pathFor, preview } from './content';

const origin = 'https://nobase911.com';
const organization = { '@type': 'Organization', name: '노베이스구조대', url: origin };
const canonical = (page: Page) => origin + pathFor(page);

export function metadataFor(page: Page): Metadata {
  const { title, description } = page;
  const url = canonical(page);
  return {
    title, description, alternates: { canonical: url },
    robots: { index: !preview() && page.status === 'published', follow: true },
    openGraph: { title, description, url, type: page.slug ? 'article' : 'website', siteName: organization.name, locale: 'ko_KR' },
  };
}

export function jsonLd(page: Page) {
  const trail = page.slug ? [hub, page] : [hub];
  const breadcrumb = {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem', position: index + 1, name: item.slug ? item.menu : 'SSIT HUB', item: canonical(item),
    })),
  };
  const article = {
    '@type': 'Article', headline: page.title, description: page.description,
    author: organization, publisher: organization, mainEntityOfPage: canonical(page),
    dateModified: page.updated, ...(page.publishedAt && { datePublished: page.publishedAt }),
  };
  return JSON.stringify({
    '@context': 'https://schema.org', '@graph': page.slug ? [breadcrumb, article] : [breadcrumb],
  }).replace(/</g, '\\u003c');
}

export function ssitSitemap() {
  return pages.filter(page => page.status === 'published')
    .map(page => ({ url: canonical(page), lastModified: page.updated }));
}
