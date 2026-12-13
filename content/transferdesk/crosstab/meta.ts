/**
 * 학교·학과 교차표의 공개 상태와 학교 주소.
 * 자료 원본은 같은 폴더의 CSV 네 개다(requirements, quota, competition, sources).
 * CSV는 요강과 경쟁률 표의 표기를 그대로 둔다. 고칠 때는 근거 그림과 대조한 뒤 고친다.
 */
export const crosstab = {
  status: 'published' as 'draft' | 'published',
  /** 요건 표의 기준 학년도 */
  year: 2027,
  /** 자료를 마지막으로 그림과 대조한 날 */
  reviewed: '2026-12-11',
};

/** 대학×학과 교차표(/table)의 공개 상태. 학과 묶음 기준은 lib/transferdesk/majors.ts에 있다. */
export const majorTable = { status: 'draft' as 'draft' | 'published' };

export type School = { slug: string; name: string; full: string };
/** 가나다순. slug는 주소(/univ/<slug>)에 쓴다. */
export const schools: School[] = [
  { slug: 'konkuk', name: '건국대', full: '건국대학교' },
  { slug: 'khu', name: '경희대', full: '경희대학교' },
  { slug: 'korea', name: '고려대', full: '고려대학교' },
  { slug: 'sogang', name: '서강대', full: '서강대학교' },
  { slug: 'uos', name: '서울시립대', full: '서울시립대학교' },
  { slug: 'skku', name: '성균관대', full: '성균관대학교' },
  { slug: 'yonsei', name: '연세대', full: '연세대학교' },
  { slug: 'cau', name: '중앙대', full: '중앙대학교' },
  { slug: 'hanyang', name: '한양대', full: '한양대학교' },
  { slug: 'hongik', name: '홍익대', full: '홍익대학교' },
];
