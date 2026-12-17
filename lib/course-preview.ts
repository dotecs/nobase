import type { Course } from './database.types';

// 강좌를 DB에 등록·공개하기 전에도 소개 화면을 여는 강좌. 공개된 강좌가 있으면 항상 DB 값을 쓴다.
// 공개를 내리면 이 출시 전 화면으로 돌아가므로, 화면을 닫으려면 여기에서도 지운다.
const previewTitles: Record<string, string> = { 'transfer-math': '환승수학' };

/** id는 DB에 없는 값이므로 조회에 쓰지 않는다. */
export function getPreviewCourse(slug: string): Course | null {
  if (!Object.prototype.hasOwnProperty.call(previewTitles, slug)) return null;
  return {
    id: `preview-${slug}`, slug, title: previewTitles[slug], description: null,
    thumbnail_url: null, is_published: true, created_at: '',
  } as Course;
}
