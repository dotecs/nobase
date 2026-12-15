import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { crosstab, pendingSchools, schools } from '@/content/transferdesk/crosstab/meta';
import { loadCrosstab, parseCsv, schoolData, subjectGroups, subjectLabel, subjectsOf, unitKey, validateCrosstab, withUnit, NO_WRITTEN, TOTAL_UNIT, campusLabel, ratioText } from './crosstab';
import { ExamSubjectsPage, UnivIndexPage, UnivPage, peopleText, scopeLabel, splitClauses } from '@/components/transferdesk/Crosstab';
import { Header } from '@/components/transferdesk/Shared';
import { isInformationPath } from './routing';
import { publishedPages } from './seo';

afterEach(() => vi.unstubAllEnvs());
const data = loadCrosstab();
const school = (name: string) => schoolData(schools.find(s => s.name === name)!);

describe('crosstab data', () => {
  it('loads the reviewed CSV files without blanks', () => {
    expect([data.requirements.length, data.quota.length, data.competition.length, data.sources.length]).toEqual([724 + 1508, 2568 + 7555, 1208 + 5451, 42 + 130]);
    // 아주대는 요강을 열지 못해 요건이 없다. 나머지 학교는 모두 요건이 있다.
    expect(schools.filter(s => !data.requirements.some(row => row.school === s.name)).map(s => s.name)).toEqual(['아주대']);
    for (const rows of [data.requirements, data.quota, data.competition]) expect(rows.every(row => row.confidence === '그림 대조함')).toBe(true);
    // 공개를 미룬 줄은 값 없이 어느 줄인지만 남는다.
    expect(data.pending.map(row => `${row.school} ${row.file}`).sort()).toEqual(['가천대 requirements', '경기대 competition', '경기대 competition', '경기대 competition', '경기대 competition', '한양대 ERICA quota', '한양대 ERICA requirements']);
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
    expect(() => validateCrosstab({ ...data, competition: [{ ...data.competition[0], ratio: '공개 안 함' }] })).toThrow('bad ratio');
    expect(() => validateCrosstab({ ...data, quota: [{ ...data.quota[0], confidence: '글자만 읽음' }] })).toThrow('unverified row');
  });
  it('joins every competition row to the quota table by unit name without the middle dot', () => {
    const quotaKeys = new Set(data.quota.map(row => [row.school, row.year, row.admission_type, unitKey(row.unit)].join('|')));
    const first = new Set(['건국대', '경희대', '고려대', '서강대', '서울시립대', '성균관대', '연세대', '중앙대', '한양대', '홍익대']);
    const loose = data.competition.filter(row => row.unit !== TOTAL_UNIT && !quotaKeys.has([row.school, row.year, row.admission_type, unitKey(row.unit)].join('|')));
    expect(loose.filter(row => first.has(row.school))).toEqual([]);
    // 2차 학교는 요강과 경쟁률 표의 이름이 달라 이어지지 않는 줄이 있다. 짐작해 잇지 않고 학교 페이지의 경쟁률 표에만 둔다.
    expect(loose.length).toBeGreaterThan(0);
    expect(unitKey('영미언어.문화학과')).toBe(unitKey('영미언어ㆍ문화학과'));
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
    expect(general.rows[0]).toMatchObject({ unit: '건축학부', cells: { '2027': { quota: '2' } } });
    // 2027 has 건축공학부 only as 학사편입: the general table must not invent a cell.
    expect(general.rows.find(row => row.unit === '건축공학부')?.cells['2027']).toBeUndefined();
  });
  it('renders every requirement row, sources and the caution on a school page', () => {
    for (const item of schools) {
      const page = schoolData(item);
      const html = renderToStaticMarkup(<UnivPage data={page}/>);
      expect(html).toContain('지원 전에는 그해 대학의 모집요강을 직접 확인하세요');
      if (!page.guide) {
        // 요건이 없는 학교: 시험이 없다고 적지 않고 요강을 열지 못했다고 적는다.
        expect(html).toContain('모집요강을 열지 못해 필기 과목, 전형 방식, 지원 자격을 싣지 못했습니다');
        expect(html).not.toContain('id="eligibility"');
        expect(html).not.toContain('필기시험 과목으로 수학이 없습니다');
        continue;
      }
      expect(html.match(/<tbody>/g)!.length).toBeGreaterThanOrEqual(2);
      const units = new Set(page.requirements.map(row => [row.campus, row.college, row.unit].join('|'))).size;
      expect(html.split('id="requirements"')[1].split('id="eligibility"')[0].match(/scope="row"/g)).toHaveLength(units);
      for (const row of page.requirements) expect(html).toContain(row.exam_subjects.replace(/&/g, '&amp;'));
      expect(html).toContain(page.guide.url.replace(/&/g, '&amp;'));
      for (const source of page.sources) expect(html).toContain(source.title);
      expect(html.match(/aria-label="무료 강의 안내"/g)).toHaveLength(1);
    }
  });
  it('shows applicants without a ratio where the university published none', () => {
    const html = renderToStaticMarkup(<UnivPage data={school('연세대')}/>);
    expect(html).toContain('경쟁률 원문에 없음');
    expect(html).toContain('지원 19');
    expect(html).toContain('>15.42</span><small');
    expect(html).toContain('전형 전체');
    expect(html).not.toContain(TOTAL_UNIT);
  });
  it('says so when a school has no past data', () => {
    const html = renderToStaticMarkup(<UnivPage data={school('서울시립대')}/>);
    expect(html).toContain('모집인원 자료를 확인하지 못한 학년도: 2023, 2024, 2025, 2026');
    expect(html).toContain('지난 경쟁률은 대학의 공개 자료를 확인하지 못해 싣지 않았습니다');
  });
  it('lists every school with data, the schools without, and all subject groups', () => {
    const index = renderToStaticMarkup(<UnivIndexPage list={schools.map(s => schoolData(s))}/>);
    expect(index.match(/href="\/td\/univ\/[a-z-]+"/g)).toHaveLength(schools.length);
    expect(schools).toHaveLength(25);
    expect(pendingSchools).toHaveLength(22);
    for (const item of pendingSchools) { expect(index).toContain(item.name); expect(schools.some(s => s.name === item.name)).toBe(false); }
    expect(index).not.toMatch(/모집 없음|0명/);
    const groups = subjectGroups();
    const html = renderToStaticMarkup(<ExamSubjectsPage groups={groups} checked="2026-12-11"/>);
    for (const group of groups) expect(html).toContain(`id="${group.id}"`);
    // 요건이 없는 학교는 '필기시험 없음'을 포함해 어느 조합에도 들어가지 않는다.
    expect(groups.some(group => group.schools.some(item => item.school.name === '아주대'))).toBe(false);
    expect(html).toContain('아주대는 2027학년도 요강을 열지 못해 어느 조합에도 넣지 않았습니다');
    expect(subjectsOf('수의학입문(전공필기20점; 주관식 단답형·논술형)')).not.toEqual([NO_WRITTEN]);
    expect(subjectsOf('일반선발 영어; 우선선발 없음')).toEqual(['영어']);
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

describe('second batch', () => {
  it('keeps shared quotas, caps and sub-tracks as the university wrote them', () => {
    expect(peopleText('전체 공동 20명; 모집단위별 모집 가능 최대인원 3명')).toBe('전체 공동 20명; 모집단위별 모집 가능 최대인원 3명');
    expect(peopleText('약간명(최대선발가능인원 3명)')).toBe('약간명(최대선발가능인원 3명)');
    expect(peopleText('일반전형 5; 자동차특성화전형 2')).toBe('일반전형 5명; 자동차특성화전형 2명');
    expect(ratioText('23.29 : 1')).toBe('23.29');
    expect(ratioText('일반전형 9.44 : 1; 자동차특성화전형 3 : 1')).toBe('일반전형 9.44; 자동차특성화전형 3');
    expect(campusLabel('죽전')).toBe('죽전캠퍼스');
    expect(campusLabel('대구캠퍼스')).toBe('대구캠퍼스');
    expect(campusLabel('확인 못 함')).toBe('캠퍼스 확인 못 함');
  });
  it('supports a school with numbers but no requirements', () => {
    const ajou = school('아주대');
    expect(ajou.requirements).toHaveLength(0);
    expect(ajou.guide).toBeUndefined();
    expect(ajou.quotaYears).toEqual(['2024', '2025', '2026', '2027']);
    const html = renderToStaticMarkup(<UnivPage data={ajou}/>);
    expect(html).toContain('미확보');
    expect(html).toContain('일반전형');
    expect(html).toContain('자동차특성화전형');
  });
  it('splits tables by campus and never mixes ERICA with Seoul', () => {
    const dankook = school('단국대');
    expect(new Set(dankook.quota.map(table => table.campus))).toEqual(new Set(['죽전', '천안']));
    for (const table of dankook.quota) for (const row of table.rows) expect(row.campus).toBe(table.campus);
    expect(data.quota.filter(row => row.school === '한양대 ERICA').every(row => row.campus === 'ERICA')).toBe(true);
    expect(data.quota.filter(row => row.school === '한양대').some(row => row.campus === 'ERICA')).toBe(false);
  });
  it('keeps total rows last and apart, and held rows off the page', () => {
    const dongguk = school('동국대');
    for (const table of dongguk.competition) { const totals = table.rows.filter(row => row.total); for (const row of totals) expect(table.rows.indexOf(row)).toBeGreaterThanOrEqual(table.rows.length - totals.length); }
    const kyonggi = renderToStaticMarkup(<UnivPage data={school('경기대')}/>);
    expect(kyonggi).toContain('검수 대기');
    expect(kyonggi).toContain('2026학년도 서울캠퍼스 일반편입 경쟁률 4줄');
    const ewha = renderToStaticMarkup(<UnivPage data={school('이화여대')}/>);
    expect(ewha).toContain('계열 전체');
    expect(ewha).toContain('알아 둘 점');
    // 수집 기록(note)은 그대로 내보이지 않는다.
    expect(ewha).not.toContain('cert_use');
    expect(kyonggi).not.toContain('원문 모집단위 단위 유지');
  });
  it('links out to universities only from the source list at the bottom', () => {
    for (const item of schools) {
      const page = schoolData(item), html = renderToStaticMarkup(<UnivPage data={page}/>);
      const [before, rest] = html.split('id="sources"'), list = rest.split('</section>')[0];
      expect(before, item.name).not.toMatch(/href="https?:/);
      expect(list.match(/href="https?:/g), item.name).toHaveLength(page.sources.length);
      for (const link of html.match(/<a [^>]*href="https?:[^>]*>/g) ?? []) expect(link, item.name).toMatch(/target="_blank" rel="noopener noreferrer"/);
      for (const id of before.match(/href="#src-[^"]+"/g) ?? []) expect(list).toContain(`id="${id.slice(7, -1)}"`);
    }
  });
  it('names the source of each year, also when the table sits in a later guide', () => {
    const html = renderToStaticMarkup(<UnivPage data={school('경기대')}/>);
    expect(html).toMatch(/2025학년도 자료에 실린 2024학년도 표/);
  });
});
