/**
 * 학교·학과 교차표의 공개 상태와 학교 주소.
 * 자료 원본은 같은 폴더의 CSV 네 개(1차 열 학교)와 batch2/ 폴더의 CSV(2차)다.
 * 2차는 scripts/transferdesk/build-crosstab-batch2.mjs 가 만든다. 검수에서 고친 칸은 review/ 에 적는다.
 * CSV는 요강과 경쟁률 표의 표기를 그대로 둔다. 고칠 때는 근거 그림과 대조한 뒤 고친다.
 */
export const crosstab = {
  status: 'published' as 'draft' | 'published',
  /** 요건 표의 기준 학년도 */
  year: 2027,
  /** 자료를 마지막으로 그림과 대조한 날 */
  reviewed: '2026-12-14',
};

/** 대학×학과 교차표(/table)의 공개 상태. 학과 묶음 기준은 lib/transferdesk/majors.ts에 있다. */
export const majorTable = { status: 'published' as 'draft' | 'published' };

export type Region = '서울' | '경기·인천' | '지방 국립';
export const REGIONS: Region[] = ['서울', '경기·인천', '지방 국립'];
/** logo는 public/transferdesk/logos/ 안의 파일 이름. 각 대학의 교표이고 출처는 docs/transferdesk-crosstab.md에 적었다. 없는 학교는 이름 첫 글자를 보인다. */
export type School = { slug: string; name: string; full: string; region: Region; logo?: string };
/** 권역별 가나다순. slug는 주소(/univ/<slug>)에 쓴다. 자료가 한 줄이라도 있는 학교만 둔다. */
export const schools: School[] = [
  { slug: 'konkuk', name: '건국대', full: '건국대학교', region: '서울', logo: 'konkuk.svg' },
  { slug: 'khu', name: '경희대', full: '경희대학교', region: '서울', logo: 'khu.png' },
  { slug: 'korea', name: '고려대', full: '고려대학교', region: '서울', logo: 'korea.svg' },
  { slug: 'dongguk', name: '동국대', full: '동국대학교', region: '서울', logo: 'dongguk.svg' },
  { slug: 'sogang', name: '서강대', full: '서강대학교', region: '서울', logo: 'sogang.png' },
  { slug: 'snu', name: '서울대', full: '서울대학교', region: '서울', logo: 'snu.svg' },
  { slug: 'uos', name: '서울시립대', full: '서울시립대학교', region: '서울', logo: 'uos.svg' },
  { slug: 'skku', name: '성균관대', full: '성균관대학교', region: '서울', logo: 'skku.svg' },
  { slug: 'sejong', name: '세종대', full: '세종대학교', region: '서울', logo: 'sejong.svg' },
  { slug: 'ssu', name: '숭실대', full: '숭실대학교', region: '서울', logo: 'ssu.png' },
  { slug: 'yonsei', name: '연세대', full: '연세대학교', region: '서울', logo: 'yonsei.svg' },
  { slug: 'ewha', name: '이화여대', full: '이화여자대학교', region: '서울', logo: 'ewha.svg' },
  { slug: 'cau', name: '중앙대', full: '중앙대학교', region: '서울', logo: 'cau.svg' },
  { slug: 'hanyang', name: '한양대', full: '한양대학교', region: '서울', logo: 'hanyang.svg' },
  { slug: 'hongik', name: '홍익대', full: '홍익대학교', region: '서울', logo: 'hongik.svg' },
  { slug: 'gachon', name: '가천대', full: '가천대학교', region: '경기·인천', logo: 'gachon.jpg' },
  { slug: 'kyonggi', name: '경기대', full: '경기대학교', region: '경기·인천', logo: 'kyonggi.svg' },
  { slug: 'dankook', name: '단국대', full: '단국대학교', region: '경기·인천', logo: 'dankook.svg' },
  { slug: 'ajou', name: '아주대', full: '아주대학교', region: '경기·인천', logo: 'ajou.png' },
  { slug: 'inha', name: '인하대', full: '인하대학교', region: '경기·인천', logo: 'inha.svg' },
  { slug: 'hanyang-erica', name: '한양대 ERICA', full: '한양대학교 ERICA', region: '경기·인천', logo: 'hanyang.svg' },
  { slug: 'kangwon', name: '강원대', full: '강원대학교', region: '지방 국립', logo: 'kangwon.svg' },
  { slug: 'knu', name: '경북대', full: '경북대학교', region: '지방 국립', logo: 'knu.jpg' },
  { slug: 'pusan', name: '부산대', full: '부산대학교', region: '지방 국립', logo: 'pusan.svg' },
  { slug: 'chungbuk', name: '충북대', full: '충북대학교', region: '지방 국립', logo: 'chungbuk.png' },
];

/**
 * 자료가 아직 없는 학교. 모집이 없다는 뜻이 아니다.
 * '자료 미확보'는 찾아봤으나 대학 사이트의 수집 허용 규칙이나 접속 문제로 열지 못한 곳, '수집 전'은 아직 시작하지 않은 곳이다.
 */
export type PendingSchool = { name: string; region: Region; state: '자료 미확보' | '수집 전'; reason: string };
const blocked = '대학 사이트의 수집 허용 규칙(robots.txt)이 막아 열지 않음';
export const pendingSchools: PendingSchool[] = [
  { name: '광운대', region: '서울', state: '자료 미확보', reason: '요강 파일이 있는 서버의 수집 허용 규칙을 확인하지 못함' },
  { name: '국민대', region: '서울', state: '자료 미확보', reason: blocked },
  { name: '서울과기대', region: '서울', state: '자료 미확보', reason: blocked },
  { name: '숙명여대', region: '서울', state: '자료 미확보', reason: '입학처 사이트 오류로 수집 허용 규칙을 확인하지 못함' },
  { name: '한국외대', region: '서울', state: '자료 미확보', reason: blocked },
  ...['덕성여대', '동덕여대', '명지대', '삼육대', '상명대', '서경대', '서울여대', '성신여대', '한성대'].map(name => ({ name, region: '서울' as Region, state: '수집 전' as const, reason: '아직 수집을 시작하지 않음' })),
  { name: '가톨릭대', region: '경기·인천', state: '자료 미확보', reason: blocked },
  { name: '인천대', region: '경기·인천', state: '자료 미확보', reason: blocked },
  { name: '한국항공대', region: '경기·인천', state: '자료 미확보', reason: '요강 파일 경로를 수집 허용 규칙이 막아 열지 않음' },
  { name: '경상국립대', region: '지방 국립', state: '자료 미확보', reason: '요강 파일 경로를 수집 허용 규칙이 막아 열지 않음' },
  { name: '전남대', region: '지방 국립', state: '자료 미확보', reason: '입학처 사이트 접속 실패로 수집 허용 규칙을 확인하지 못함' },
  { name: '전북대', region: '지방 국립', state: '자료 미확보', reason: blocked },
  { name: '제주대', region: '지방 국립', state: '자료 미확보', reason: blocked },
  { name: '충남대', region: '지방 국립', state: '자료 미확보', reason: blocked },
];
