import { facts, sources, type Fact, type FactStatus } from '@/content/ssit/facts';
import { details, hub, pages, type Detail, type Page } from '@/content/ssit/pages';

export const statuses: Record<FactStatus, [string, string]> = {
  confirmed: ['공식 확인', '회사 공식 매체나 법령 원문에서 확인한 내용'],
  past: ['공식 확인(과거)', '공식 자료지만 2년이 넘었거나 지난 시점의 설명'],
  press: ['언론 보도', '보도로만 확인한 내용'],
  pending: ['확인 중', '믿을 만한 공개 근거를 찾지 못한 항목'],
};

export const preview = () => process.env.VERCEL_ENV !== 'production';
export const visible = (page: Page) => preview() || page.status === 'published';
export const pathFor = (page: Page) => page.slug ? '/ssit/' + page.slug : '/ssit';

function lookup<T extends { id: string }>(items: T[]) {
  const index = new Map(items.map(item => [item.id, item]));
  return (id: string) => {
    const item = index.get(id);
    if (!item) throw new Error('Unknown SSIT reference: ' + id);
    return item;
  };
}

export const fact = lookup(facts);
export const source = lookup(sources);
export const shortValue = (id: string) => fact(id).short ?? statuses.pending[0];
export const latest = (rows: Fact[]) => rows.reduce((date, row) => date > row.checkedAt ? date : row.checkedAt, '');

export function detailFacts(page: Detail) {
  const ids = [...page.summary, ...page.sections.flatMap(section => section.facts)];
  return Array.from(new Set(ids), fact);
}

export function hubFacts() {
  return [
    ...hub.definition.map(fact), ...hub.summary.map(fact),
    ...hub.questions.flatMap(question => question.facts.map(fact)),
    ...details.filter(visible).flatMap(page => page.sections.flatMap(section => section.short ? [fact(section.short)] : [])),
    ...facts.filter(row => row.status === 'pending'),
  ];
}

export function validateContent() {
  const ids = [...facts, ...sources].map(row => row.id);
  if (new Set(ids).size !== ids.length) throw new Error('Duplicate SSIT id');
  if (hub.status === 'draft' && pages.some(page => page.status === 'published')) {
    throw new Error('Publish the SSIT hub first');
  }
  for (const row of facts) {
    const refs = row.sources.map(source);
    const valid = row.status === 'pending'
      ? row.value === null && row.basis === null && !refs.length
      : row.value?.trim() && row.basis?.trim() && refs.length;
    if (!valid || !row.checkedAt) throw new Error('Invalid SSIT fact: ' + row.id);
    if (['confirmed', 'past'].includes(row.status) && !refs.some(ref => ref.kind !== 'press')) {
      throw new Error('Official source required: ' + row.id);
    }
  }
  hubFacts();
  for (const page of details) {
    detailFacts(page);
    for (const section of page.sections) {
      if (section.short) fact(section.short);
    }
  }
}
