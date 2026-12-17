import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import TransferLanding from '@/components/landing/TransferLanding';
import PricingPlans from '@/components/pricing/PricingPlans';
import landing, { transferLanding } from '@/content/courses/transfer-math';
import { trainingLanding } from '@/content/courses/n-training';
import transfer from '@/content/pricing/transfer-math';
import training from '@/content/pricing/n-training';
import { getCourseLanding } from '@/content/courses';
import { getPricingContent } from '@/content/pricing';
import { programs } from '@/content/programs';
import abilities from '@/content/curricula/abilities.json';
import type { Cohort, Course } from './database.types';
import type { PricingContent } from '@/content/pricing/types';

// All rendering uses local fixtures. Any accidental database call must fail.
vi.mock('@/lib/supabase-server', () => ({ createServerSupabaseClient: () => { throw new Error('No database in sales tests'); } }));
vi.mock('react', async importOriginal => ({ ...await importOriginal<typeof import('react')>(), cache: <T,>(fn: T) => fn }));

export const course = {
  id: 'transfer-fixture', slug: 'transfer-math', title: '환승수학',
  description: null, thumbnail_url: null, is_published: true, created_at: '2026-12-08',
} as Course;
export const cohorts = ['BASIC', 'PREMIUM', 'STANDARD'].map((name, i) => ({
  id: name.toLowerCase(), course_id: course.id, title: `환승수학 ${name}`,
  price: { BASIC: 190000, PREMIUM: 690000, STANDARD: 390000 }[name],
  original_price: null, max_students: null, starts_at: null,
  is_active: true, created_at: `2026-12-0${i + 1}`,
})) as Cohort[];
const renderPlans = (content: PricingContent = transfer, enrolledIds: string[] = [], data = cohorts) => renderToStaticMarkup(
  <PricingPlans content={content} course={course} cohorts={data} enrolledIds={enrolledIds} isLoggedIn={false} />,
);
const visibleText = (html: string) => html.replace(/<[^>]*>/g, '').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');

describe('환승수학 판매 문구', () => {
  it('registers both content files and the catalog entry', () => {
    expect(getCourseLanding('transfer-math')).toBe(landing);
    expect(getPricingContent('transfer-math')).toBe(transfer);
    expect(programs.find(p => p.slug === 'transfer-math')).toMatchObject({ title: '환승수학', audience: '편입수학을 기초부터', summary: '수 체계부터 미분·적분까지, 한 과목씩 순서대로' });
    expect(programs.find(p => p.slug === 'transfer-math')).not.toHaveProperty('comingSoon');
  });
  it('contains none of the prohibited marketing words', () => {
    const source = ['content/courses/transfer-math.ts', 'content/pricing/transfer-math.ts'].map(path => readFileSync(path, 'utf8'));
    const strings = (value: unknown): string[] => typeof value === 'string' ? [value] : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [];
    // Capital AI is prohibited; identifiers such as training and available are not copy.
    const copy = [...source, ...strings(transferLanding), ...strings(transfer), ...strings(programs.find(p => p.slug === 'transfer-math'))].join('\n');
    for (const word of ['AI', '인공지능', '1기', '시범', '체험', '베타', '최초', '유일', '혁신', '최저가', '합격', '영어']) expect(copy).not.toContain(word);
  });
  it('matches all six canonical abilities, allowing only the source terminal period', () => {
    expect(transferLanding.abilities.items).toHaveLength(6);
    for (const item of transferLanding.abilities.items) {
      expect(abilities.abilities.find(a => a.id === item.id)?.text).toBe(`${item.text}.`);
    }
  });
  it('shares the instructor identity without interviews', () => {
    for (const key of ['asset', 'alt', 'name', 'education', 'credentials'] as const) expect(transferLanding.instructor[key]).toBe(trainingLanding.instructor[key]);
    expect(transferLanding.instructor).not.toHaveProperty('interviews');
  });
});

describe('고정 기수로 그린 플랜 카드', () => {
  it('orders PREMIUM, STANDARD, BASIC and formats the database prices', () => {
    const html = renderPlans();
    const cards = html.match(/<article\b[\s\S]*?<\/article>/g)!;
    expect(cards).toHaveLength(3);
    ['PREMIUM', 'STANDARD', 'BASIC'].forEach((name, i) => expect(cards[i]).toContain(name));
    ['690,000원', '390,000원', '190,000원'].forEach((price, i) => expect(visibleText(cards[i])).toContain(price));
    expect(html).not.toMatch(/정원 \d+명/);
    expect(html.split(transfer.capacityNote!)).toHaveLength(2);
    expect(html.indexOf(transfer.capacityNote!)).toBeGreaterThan(html.lastIndexOf('</article>'));
  });
  it('disables all checkout buttons until URLs exist, including unmatched cohorts', () => {
    const html = renderPlans();
    expect(html).not.toContain('/enroll/');
    expect(html.match(/<button[^>]*disabled=""[^>]*>12월 21일 판매 시작<\/button>/g)).toHaveLength(3);
    expect(renderPlans(transfer, [], [{ ...cohorts[0], title: '추가 플랜' }])).not.toContain('/enroll/');
  });
  it('opens each provided store URL in a new tab', () => {
    const content = { ...transfer, plans: transfer.plans.map(plan => ({ ...plan, checkoutUrl: `https://smartstore.naver.com/fixture/products/${plan.match}` })) };
    const html = renderPlans(content);
    for (const plan of content.plans) expect(html).toContain(`href="${plan.checkoutUrl}" target="_blank" rel="noopener noreferrer">등록하기`);
    expect(html).not.toContain('/enroll/');
    expect(html).not.toContain('disabled');
  });
  it('preserves the existing enrolled learner link', () => {
    expect(renderPlans(transfer, ['premium'])).toContain('/courses/transfer-fixture/cohorts/premium/curriculum');
  });
  it('keeps n-training internal enrollment fallback when checkoutUrl is absent', () => {
    const content = { ...training, plans: training.plans.map(plan => ({ ...plan, checkoutUrl: undefined })) };
    const html = renderToStaticMarkup(<PricingPlans course={{ ...course, slug: 'n-training' }} cohorts={cohorts} enrolledIds={[]} content={content} isLoggedIn={false} />);
    for (const cohort of cohorts) expect(html).toContain(`/courses/n-training/enroll/${cohort.id}`);
    expect(html).not.toContain('disabled');
    expect(html).not.toContain(transfer.capacityNote!);
  });
});

describe('고정 강좌로 그린 소개 화면', () => {
  it('renders nine sections in order, all headings and supplied copy', () => {
    const html = renderToStaticMarkup(<TransferLanding content={transferLanding} course={course} cohorts={cohorts} enrolledIds={[]} isLoggedIn={false} />);
    const ids = [...html.matchAll(/<section id="([^"]+)"/g)].map(match => match[1]);
    expect(ids).toEqual(['top', 'overview', 'curriculum', 'abilities', 'support', 'instructor', 'value', 'plans', 'faq']);
    const text = visibleText(html);
    for (const key of ['hero', 'overview', 'curriculum', 'abilities', 'support', 'instructor', 'value', 'plans', 'faq'] as const) {
      for (const line of transferLanding[key].title) expect(text).toContain(line);
    }
    for (const subject of transferLanding.curriculum.subjects) { expect(text).toContain(subject.name); expect(text).toContain(subject.status); }
    for (const faq of transferLanding.faq.items) { expect(text).toContain(faq.q); expect(text).toContain(faq.a); }
    expect(html.match(/href="\/subjects\/basic"[^>]*>무료 강의/g)).toHaveLength(2);
    expect(html).not.toMatch(/youtube|youtu\.be|ytimg|\/enroll\/|hero-brand|subject-.*\.webp|exam-sheet|materials-|curriculum-steps/i);
    expect(text).not.toContain('오전반');
    expect(text).not.toContain('톡톡으로 무료 강의 링크 받기');
    expect(text).not.toContain('목차 펼치기');
  });
});
