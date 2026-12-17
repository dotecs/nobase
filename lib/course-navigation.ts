import { programs } from '@/content/programs';
import type { Course } from './database.types';

export interface SectionNavigation { title: string; items: { label: string; href: string }[] }

/** 과정마다 더 있는 하위 페이지. */
const programPages: Partial<Record<string, SectionNavigation['items']>> = {
  'n-training': [{ label: '무료 강의', href: '/free' }],
  'transfer-math': [{ label: '전체 과목', href: '/subjects' }],
};

/** 과정 서브 메뉴. 페이지로 이동하는 링크만 둔다(같은 화면 안의 스크롤 링크 금지). */
export function getCourseNavigation(course: Pick<Course, 'id' | 'slug' | 'title'>): SectionNavigation {
  const pages = (course.slug && Object.prototype.hasOwnProperty.call(programPages, course.slug) && programPages[course.slug]) || [];
  const base = `/courses/${course.slug ?? course.id}`;
  // DB 강좌명은 부제까지 붙어 길 수 있어 프로그램 목록의 짧은 이름을 먼저 쓴다.
  const title = programs.find(program => program.slug === course.slug)?.title ?? course.title;
  return { title, items: [
    { label: '과정 소개', href: base },
    ...pages,
    { label: '플랜·가격', href: `${base}/pricing` },
  ] };
}
