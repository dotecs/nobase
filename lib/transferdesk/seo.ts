import type { Metadata } from 'next';
import type { Guide, Glossary } from './content';
import { loadContent } from './content';
import { isPreview } from './settings';
import { TRANSFERDESK_ORIGIN } from './routing';
import { lineById } from '@/content/transferdesk/lines';
import { crossYears } from './majors';
import { community } from '@/content/transferdesk/community';
import { crosstab, majorTable, schools } from '@/content/transferdesk/crosstab/meta';

export const siteName = '환승안내소';
export const siteDescription = '편입을 준비하며 묻게 되는 질문에 하나씩 답합니다.';
export const canonical = (path: string) => TRANSFERDESK_ORIGIN + (path === '/' ? '' : path);
export const organization = { '@type': 'Organization', '@id': canonical('/#organization'), name: siteName, url: canonical('/') };
export function pageMetadata(path: string, title: string, description: string, article?: Guide): Metadata {
  const fullTitle = path === '/' ? '환승안내소 | 편입 가이드' : `${title} | 환승안내소`;
  const images = [{ url: canonical('/transferdesk/share.png'), width: 1200, height: 630, alt: '환승안내소 · 편입 가이드' }];
  return {
    title: { absolute: fullTitle }, description,
    alternates: { canonical: canonical(path) },
    robots: { index: !isPreview(), follow: true },
    openGraph: { title: fullTitle, description, url: canonical(path), siteName, locale: 'ko_KR', images,
      ...(article ? { type: 'article' as const, publishedTime: article.published, modifiedTime: article.updated } : { type: 'website' as const }) },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: images.map(i => i.url) },
  };
}
export function hubStructuredData() {
  return { '@context': 'https://schema.org', '@graph': [organization,
    { '@type': 'WebSite', '@id': canonical('/#website'), name: siteName, url: canonical('/'), description: siteDescription, inLanguage: 'ko-KR', publisher: { '@id': organization['@id'] } }] };
}
export function guideStructuredData(guide: Guide) {
  const url = canonical(`/guide/${guide.slug}`);
  const description = guide.description || guide.answer;
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: guide.title, description, datePublished: guide.published, dateModified: guide.updated,
      author: { '@id': organization['@id'] }, publisher: organization, mainEntityOfPage: url, image: canonical('/transferdesk/share.png'), inLanguage: 'ko-KR' },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: siteName, item: canonical('/') },
      { '@type': 'ListItem', position: 2, name: lineById(guide.line).name, item: canonical(`/#line-${guide.line}`) },
      { '@type': 'ListItem', position: 3, name: guide.title, item: url }] },
    { '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: guide.title, acceptedAnswer: { '@type': 'Answer', text: guide.answer } }] },
  ] };
}
export function glossaryStructuredData(glossary: Glossary) {
  return { '@context': 'https://schema.org', '@type': 'DefinedTermSet', '@id': canonical('/glossary'), name: glossary.title,
    description: glossary.intro, inLanguage: 'ko-KR', hasDefinedTerm: glossary.entries.map(term => ({
      '@type': 'DefinedTerm', '@id': canonical(`/glossary#${term.id}`), name: term.term, alternateName: term.aliases,
      description: term.definition, inDefinedTermSet: canonical('/glossary'),
    })) };
}
export function publishedPages(data = loadContent()) {
  const pages: { path: string; updated?: string }[] = [{ path: '/' }];
  if (data.about.status === 'published') pages.push({ path: '/about', updated: data.about.updated });
  if (data.notices.status === 'published') pages.push({ path: '/notices', updated: data.notices.universities.reduce((latest, u) => u.checked > latest ? u.checked : latest, data.notices.checked) });
  // The glossary has no editorial updated date yet; do not invent a lastmod.
  if (data.glossary.status === 'published') pages.push({ path: '/glossary' });
  for (const guide of data.guides) if (guide.status === 'published') pages.push({ path: `/guide/${guide.slug}`, updated: guide.updated });
  if (crosstab.status === 'published') {
    for (const path of ['/univ', ...schools.map(school => `/univ/${school.slug}`), '/exam-subjects']) pages.push({ path, updated: crosstab.reviewed });
  }
  if (majorTable.status === 'published') {
    const years = crossYears();
    for (const year of years) pages.push({ path: year === years[0] ? '/table' : `/table/${year}`, updated: crosstab.reviewed });
  }
  if (community.status === 'published') pages.push({ path: '/community' }, { path: '/community/rules', updated: community.rulesVersion });
  return pages;
}
export function breadcrumbStructuredData(items: { name: string; path: string }[]) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ name: siteName, path: '/' }, ...items]
    .map((item, index) => ({ '@type': 'ListItem', position: index + 1, name: item.name, item: canonical(item.path) })) };
}
export function serializeJsonLd(data: unknown) { return JSON.stringify(data).replace(/</g, '\\u003c'); }
