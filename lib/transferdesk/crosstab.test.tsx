import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { crosstab, schools } from '@/content/transferdesk/crosstab/meta';
import { loadCrosstab, parseCsv, schoolData, subjectGroups, subjectLabel, subjectsOf, unitKey, validateCrosstab, withUnit, NO_WRITTEN, TOTAL_UNIT } from './crosstab';
import { ExamSubjectsPage, UnivIndexPage, UnivPage, peopleText, scopeLabel, splitClauses } from '@/components/transferdesk/Crosstab';
import { Header } from '@/components/transferdesk/Shared';
import { isInformationPath } from './routing';
import { publishedPages } from './seo';

afterEach(() => vi.unstubAllEnvs());
const data = loadCrosstab();
const school = (name: string) => schoolData(schools.find(s => s.name === name)!);

describe('crosstab data', () => {
  it('loads the reviewed CSV files without blanks', () => {
    expect([data.requirements.length, data.quota.length, data.competition.length, data.sources.length]).toEqual([724, 2568, 1208, 42]);
    expect(new Set(data.requirements.map(row => row.school))).toEqual(new Set(schools.map(s => s.name)));
    expect(data.requirements.every(row => row.confidence === '그림 대조함')).toBe(true);
  });
  it('parses quoted commas, doubled quotes and line breaks', () => {
    expect(parseCsv('a,b\n"1,2","say ""hi""\nthere"\r\n3,4\n')).toEqual([{ a: '1,2', b: 'say "hi"\nthere' }, { a: '3', b: '4' }]);
    expect(() => parseCsv('a,b\n1\n')).toThrow('expected 2 cells');
    expect(() => parseCsv('a\n"open')).toThrow('Unterminated');
  });
  it('rejects unknown schools, unknown sources, duplicate rows and invented ratios', () => {
    const first = data.requirements[0];
    expect(() => validateCrosstab({ ...data, requirements: [{ ...first, school: '없는대' }] })).toThrow('unknown school');
    expect(() => validateCrosstab({ ...data, requirements: [{ ...first, source_id: 'none' }] })).toThrow('unknown source');
    expect(() => validateCrosstab({ ...data, requirements: [first, first] })).toThrow('duplicate row');
    expect(() => validateCrosstab({ ...data, competition: [{ ...data.competition[0], ratio: '약 3' }] })).toThrow('bad ratio');
  });
  it('joins every competition row to the quota table by unit name without the middle dot', () => {
    const quotaKeys = new Set(data.quota.map(row => [row.school, row.year, row.admission_type, unitKey(row.unit)].join('|')));
    const rows = data.competition.filter(row => row.unit !== TOTAL_UNIT);
    expect(rows.filter(row => !quotaKeys.has([row.school, row.year, row.admission_type, unitKey(row.unit)].join('|')))).toEqual([]);
    expect(unitKey('언더우드학부(인문·사회)')).toBe(unitKey('언더우드학부(인문사회)'));
  });
  it('classifies written subjects by the written track only', () => {
    expect(subjectsOf('수학 40%; 물리 30%; 화학 30%')).toEqual(['수학', '물리', '화학']);
    expect(subjectsOf('경제수학 50%; 통계학 50%')).toEqual(['수학', '통계']);
    expect(subjectsOf('영어논술')).toEqual(['논술']);
    expect(subjectsOf('일반선발: 영어20문항40점; 수학20문항60점; 우선선발 필기 없음')).toEqual(['수학', '영어']);
    expect(subjectsOf('유형2 필기 없음(면접)')).toEqual([NO_WRITTEN]);
    expect(subjectsOf('실기: 지정 4곡; 세부 배점 요강에 없음')).toEqual(['실기']);
    expect(subjectLabel(['수학'])).toBe('수학만');
    expect(subjectGroups().reduce((sum, group) => sum + group.rows, 0)).toBe(data.requirements.length);
  });
  it('adds units to bare numbers only', () => {
    expect(withUnit('7', '배수')).toBe('7배수');
    expect(withUnit('7(일반선발); 없음(우선선발)', '배수')).toBe('7배수(일반선발); 없음(우선선발)');
    expect(withUnit('3~5배수', '배수')).toBe('3~5배수');
    expect(withUnit('영어·수학 합계90', '분')).toBe('영어·수학 합계90분');
    expect(withUnit('90분', '분')).toBe('90분');
  });
  it('formats quotas and names a scope by track before listing units', () => {
    expect(peopleText('2')).toBe('2명');
    expect(peopleText('유형1 2; 유형2 1')).toBe('유형1 2명; 유형2 1명');
    expect(peopleText('1명 이내')).toBe('1명 이내');
    expect(peopleText('문과대학 공동 10')).toBe('문과대학 공동 10명');
    const yonsei = data.requirements.filter(row => row.school === '연세대');
    expect(scopeLabel(yonsei, yonsei)).toBe('모든 모집단위');
    expect(scopeLabel(yonsei.filter(row => row.admission_type === '학사편입'), yonsei)).toBe('학사편입');
    expect(scopeLabel(yonsei.slice(0, 1), yonsei)).toBe('일반편입 국어국문학과');
  });
  it('keeps semicolons inside parentheses together', () => {
    expect(splitClauses('가(나; 다); 라')).toEqual(['가(나; 다)', '라']);
  });
});

describe('crosstab pages', () => {
  it('pivots five years of quota and keeps renamed units apart', () => {
    const hanyang = school('한양대');
    expect(hanyang.quotaYears).toEqual(['2023', '2024', '2025', '2026', '2027']);
    expect(hanyang.competitionYears).toEqual(['2023', '2024', '2025', '2026']);
    const general = hanyang.quota.find(table => table.type === '일반편입')!;
    expect(general.rows[0]).toMatchObject({ unit: '건축학부', cells: { '2027': '2' } });
    // 2027 has 건축공학부 only as 학사편입: the general table must not invent a cell.
    expect(general.rows.find(row => row.unit === '건축공학부')?.cells['2027']).toBeUndefined();
  });
  it('renders every requirement row, sources and the caution on a school page', () => {
    for (const item of schools) {
      const page = schoolData(item);
      const html = renderToStaticMarkup(<UnivPage data={page}/>);
      expect(html.match(/<tbody>/g)!.length).toBeGreaterThanOrEqual(2);
      const units = new Set(page.requirements.map(row => [row.campus, row.college, row.unit].join('|'))).size;
      expect(html.split('id="requirements"')[1].split('id="eligibility"')[0].match(/scope="row"/g)).toHaveLength(units);
      for (const row of page.requirements) expect(html).toContain(row.exam_subjects.replace(/&/g, '&amp;'));
      expect(html).toContain('지원 전에는 그해 대학의 모집요강을 직접 확인하세요');
      expect(html).toContain(page.guide.url.replace(/&/g, '&amp;'));
      for (const source of page.sources) expect(html).toContain(source.title);
      expect(html.match(/aria-label="무료 강의 안내"/g)).toHaveLength(1);
    }
  });
  it('shows applicants without a ratio where the university published none', () => {
    const html = renderToStaticMarkup(<UnivPage data={school('연세대')}/>);
    expect(html).toContain('<small>지원 19</small>');
    expect(html).toContain('15.42<small');
    expect(html).toContain('전형 전체');
    expect(html).not.toContain(TOTAL_UNIT);
  });
  it('says so when a school has no past data', () => {
    const html = renderToStaticMarkup(<UnivPage data={school('서울시립대')}/>);
    expect(html).toContain('모집인원 자료를 확인하지 못한 학년도: 2023, 2024, 2025, 2026');
    expect(html).toContain('지난 경쟁률은 대학의 공개 자료를 확인하지 못해 싣지 않았습니다');
  });
  it('lists ten schools and all subject groups with preview links', () => {
    const index = renderToStaticMarkup(<UnivIndexPage list={schools.map(s => schoolData(s))}/>);
    expect(index.match(/href="\/td\/univ\/[a-z]+"/g)).toHaveLength(10);
    const groups = subjectGroups();
    const html = renderToStaticMarkup(<ExamSubjectsPage groups={groups} checked="2026-12-11"/>);
    for (const group of groups) expect(html).toContain(`id="${group.id}"`);
    expect(html).toContain('수학만');
  });
  it('writes no interpretation next to numbers', () => {
    const html = schools.map(s => renderToStaticMarkup(<UnivPage data={schoolData(s)}/>)).join('');
    expect(html).not.toMatch(/노려볼|유리|불리|합격 가능|낮은 편|높은 편/);
  });
});

describe('crosstab draft boundary', () => {
  it('routes the new public paths and nothing looser', () => {
    for (const path of ['/univ', '/univ/yonsei', '/exam-subjects']) expect(isInformationPath(path)).toBe(true);
    for (const path of ['/univ/', '/univ/Yonsei', '/univ/a/b', '/univ/yonsei.json', '/major/math']) expect(isInformationPath(path)).toBe(false);
  });
  it('is in the production menu and sitemap only when published', () => {
    const published = crosstab.status === 'published';
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(renderToStaticMarkup(<Header/>).includes('href="/univ"')).toBe(published);
    const paths = publishedPages().map(page => page.path).filter(path => path.startsWith('/univ') || path === '/exam-subjects');
    expect(paths).toEqual(published ? ['/univ', ...schools.map(school => `/univ/${school.slug}`), '/exam-subjects'] : []);
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(renderToStaticMarkup(<Header/>)).toContain('href="/td/univ"');
  });
});
