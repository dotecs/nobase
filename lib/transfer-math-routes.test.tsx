import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Course } from './database.types';
import LandingPage, { generateMetadata as landingMetadata } from '@/app/(main)/courses/[courseId]/page';
import PricingPage, { generateMetadata as pricingMetadata } from '@/app/(main)/courses/[courseId]/pricing/page';
import landing from '@/content/courses/transfer-math';
import pricing from '@/content/pricing/transfer-math';

const mocks = vi.hoisted(() => ({
  resolve: vi.fn(), curriculum: vi.fn(), freeLesson: vi.fn(), client: vi.fn(),
}));
vi.mock('@/lib/courses', () => ({
  resolveCourse: mocks.resolve, getPublicCurriculum: mocks.curriculum, getFirstFreeLesson: mocks.freeLesson,
  courseHref: (course: Course) => `/courses/${course.slug ?? course.id}`, isUuid: () => false,
  getCourseCta: () => ({ href: null, label: '' }),
}));
vi.mock('@/lib/supabase-server', () => ({ createServerSupabaseClient: mocks.client, getUser: async () => null, getProfile: async () => null }));
vi.mock('next/navigation', () => ({ usePathname: () => '/courses/transfer-math', notFound: () => { throw new Error('404'); }, redirect: () => { throw new Error('redirect'); } }));
vi.mock('@/components', () => ({ Header: () => <header /> }));
const params = { params: Promise.resolve({ courseId: 'transfer-math' }) };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.resolve.mockResolvedValue({ id: 'fixture', slug: 'transfer-math', title: 'DB title', is_published: true });
  mocks.curriculum.mockResolvedValue({ subjects: [], lessons: [] });
  mocks.freeLesson.mockResolvedValue({ id: 'db-free-lesson' });
  mocks.client.mockImplementation(async () => {
    const result = { data: ['BASIC', 'STANDARD', 'PREMIUM'].map((name, i) => ({
      id: name, title: `환승수학 ${name}`, is_active: true, price: [190000, 390000, 690000][i], max_students: null, created_at: '2026-12-08',
    })), error: null };
    const query = { select: () => query, eq: () => query, order: () => query, then: (resolve: (value: typeof result) => unknown) => Promise.resolve(resolve(result)) };
    return { from: () => query };
  });
});

describe('환승수학 라우트 — DB 대신 고정 자료', () => {
  it('uses the exact metadata title without the inherited site-title suffix', async () => {
    expect(await landingMetadata(params)).toMatchObject({ title: { absolute: landing.metadataTitle }, description: landing.tagline });
  });
  it('omits the pricing brand image and openGraph images when absent', async () => {
    const metadata = await pricingMetadata(params);
    expect(metadata.openGraph).not.toHaveProperty('images');
    const html = renderToStaticMarkup(await PricingPage(params));
    expect(html).not.toContain('hero-brand');
    expect(html).not.toContain('/enroll/');
    expect(html).toContain(pricing.capacityNote);
    expect(html).toContain('← 커리큘럼 소개로');
  });
  it('selects the transfer landing without requesting database curriculum or a free lesson', async () => {
    const html = renderToStaticMarkup(await LandingPage(params));
    expect(html).toContain('서울에서.');
    expect(html.match(/href="\/subjects\/basic"[^>]*>무료 강의/g)).toHaveLength(2);
    expect(html).not.toContain('href="/free"');
    expect(html).toContain('href="/subjects"');
    expect(mocks.curriculum).not.toHaveBeenCalled();
    expect(mocks.freeLesson).not.toHaveBeenCalled();
  });
  it.each([null, { id: 'fixture', slug: 'transfer-math', is_published: false }])('opens the pre-launch pages without course queries for absent or unpublished course: %s', async course => {
    mocks.resolve.mockResolvedValue(course);
    expect(await landingMetadata(params)).toMatchObject({ title: { absolute: landing.metadataTitle } });
    const pages = [renderToStaticMarkup(await LandingPage(params)), renderToStaticMarkup(await PricingPage(params))];
    expect(pages[0]).toContain('href="/subjects"');
    for (const html of pages) {
      expect(html.match(/<button[^>]*disabled=""[^>]*>12월 21일 판매 시작<\/button>/g)).toHaveLength(3);
      expect(html).not.toMatch(/\d원|\/enroll\/|preview-transfer-math|현재 모집 중인 기수가 없습니다/);
    }
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it('keeps the closed state when the published course has no active cohort', async () => {
    const query = { select: () => query, eq: () => query, order: () => query, then: (resolve: (value: unknown) => unknown) => Promise.resolve(resolve({ data: [], error: null })) };
    mocks.client.mockResolvedValue({ from: () => query });
    const html = renderToStaticMarkup(await LandingPage(params));
    expect(html).toContain('현재 모집 중인 기수가 없습니다');
    expect(html).not.toContain('12월 21일 판매 시작');
  });
  it('retains 404 for other absent or unpublished courses', async () => {
    const other = { params: Promise.resolve({ courseId: 'root-math' }) };
    for (const course of [null, { id: 'fixture', slug: 'root-math', is_published: false }]) {
      mocks.resolve.mockResolvedValue(course);
      await expect(LandingPage(other)).rejects.toThrow('404');
      await expect(PricingPage(other)).rejects.toThrow('404');
    }
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it('keeps n-training metadata and database curriculum behavior', async () => {
    mocks.resolve.mockResolvedValue({ id: 'training', slug: 'n-training', title: '뇌지컬 트레이닝', is_published: true });
    expect((await landingMetadata(params)).title).toBe('뇌지컬 트레이닝 | 노베이스구조대');
    expect((await pricingMetadata(params)).openGraph).toHaveProperty('images');
    const html = renderToStaticMarkup(await LandingPage(params));
    expect(html).toContain('/courses/n-training/free/db-free-lesson');
    expect(mocks.curriculum).toHaveBeenCalledWith('training');
    expect(mocks.freeLesson).toHaveBeenCalledWith('training');
  });
});
