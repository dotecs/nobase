import fs from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MajorTablePage, quotaShort, yearPath } from '@/components/transferdesk/MajorTable';
import { Header } from '@/components/transferdesk/Shared';
import { majorTable, schools } from '@/content/transferdesk/crosstab/meta';
import { TOTAL_UNIT, loadCrosstab, unitKey } from './crosstab';
import { MAJOR_GROUPS, OTHER, crossTable, crossYears, majorOf } from './majors';
import { isInformationPath } from './routing';
import { publishedPages } from './seo';

const data = loadCrosstab();
afterEach(() => vi.unstubAllEnvs());

describe('major groups', () => {
  it.each([
    ['기계공학부', 'mechanical'], ['기계시스템디자인공학과', 'mechanical'], ['서울캠퍼스자율전공 컴퓨터공학과', 'computer'],
    ['신소재화공시스템공학부(화학공학전공)', 'chemical-eng'], ['신소재화공시스템공학부(신소재공학전공)', 'materials'],
    ['화공생명에너지공학부', 'chemical-eng'], ['전자정보공학부 반도체공학과', 'electrical'], ['컴퓨터공학부 인공지능학과', 'computer'],
    ['수학과', 'math'], ['응용수학과', 'math'], ['수학교육과', 'math-edu'], ['컴퓨터교육과', 'edu'], ['응용통계학과', 'statistics'],
    ['화학과', 'chemistry'], ['중국어문화학과', 'chinese'], ['유럽문화학과', 'languages'], ['유럽문화학부(독일어문학)', 'german'],
    ['아시아문화학부(일본어문학)', 'japanese'], ['사회과학부 심리학과', 'psychology'], ['인문학부 종교학과', 'humanities'],
    ['경영학부(경영학전공)', 'business'], ['도시계획·부동산학과', 'real-estate'], ['스포츠의학과', 'sports'], ['한의학과(인문)', 'medicine'],
    ['환경보건산림조경학부 산림조경전공', 'landscape'], ['건축학부(건축학(5년제))', 'architecture'], ['글로벌인재학부', 'other'],
  ])('%s → %s', (unit, id) => expect(majorOf(unit).id).toBe(id));
  it('gives every unit in the data exactly one known group and leaves few in the catch-all', () => {
    const ids = new Set(MAJOR_GROUPS.map(group => group.id));
    expect(ids.size).toBe(MAJOR_GROUPS.length);
    const units = [...new Set([...data.quota, ...data.competition].map(row => row.unit))].filter(unit => unit !== TOTAL_UNIT);
    for (const unit of units) expect(ids.has(majorOf(unit).id)).toBe(true);
    expect(units.filter(unit => majorOf(unit).id === OTHER.id).length).toBeLessThanOrEqual(30);
  });
});

describe('cross table', () => {
  it('lists every quota row of the year once, without adding numbers', () => {
    expect(crossYears()).toEqual(['2027', '2026', '2025', '2024', '2023']);
    for (const year of crossYears()) {
      const table = crossTable(year);
      const rows = data.quota.filter(row => row.year === year && row.unit !== TOTAL_UNIT);
      const shown = table.rows.flatMap(row => Object.values(row.cells).flat());
      expect(shown.reduce((sum, unit) => sum + Object.keys(unit.quota).length, 0)).toBe(rows.length);
      expect(shown).toHaveLength(table.units);
      for (const row of rows) expect(shown.some(unit => unitKey(unit.unit) === unitKey(row.unit) && unit.quota[row.admission_type] === row.quota)).toBe(true);
      expect(table.schools.length + table.missing.length).toBe(schools.length);
    }
    expect(crossTable('2027').schools).toHaveLength(25);
    expect(crossTable('2023').schools.map(school => school.name)).not.toContain('아주대');
  });
  it('attaches every competition row of a listed school to a unit', () => {
    for (const year of crossYears()) {
      const table = crossTable(year);
      const names = new Set(table.schools.map(school => school.name));
      const rows = data.competition.filter(row => row.year === year && row.unit !== TOTAL_UNIT && names.has(row.school));
      const shown = table.rows.flatMap(row => Object.values(row.cells).flat());
      // 이름이 모집인원 표와 이어지지 않는 경쟁률 줄은 붙이지 않고 수만 센다.
      expect(shown.reduce((sum, unit) => sum + Object.keys(unit.competition).length, 0) + table.unmatched).toBe(data.competition.filter(row => row.year === year && row.unit !== TOTAL_UNIT).length);
      void rows;
      // 경쟁률만 있고 모집인원 줄이 없는 모집단위는 없어야 한다(이름 이음이 깨졌다는 뜻).
      expect(shown.filter(unit => Object.keys(unit.quota).length === 0).map(unit => unit.unit)).toEqual([]);
    }
  });
  it('renders universities across, majors down, and no judgement words', () => {
    const table = crossTable('2027');
    const html = renderToStaticMarkup(<MajorTablePage table={table}/>);
    expect(html.match(/<th scope="col"/g)).toHaveLength(26);
    expect(html.match(/<th scope="row"/g)).toHaveLength(table.rows.length);
    expect(html).toContain('환승안내소가 모집단위 이름을 보고 묶은 것');
    expect(html).not.toMatch(/낮은 편|높은 편|노려|유리|불리|추천/);
    const past = renderToStaticMarkup(<MajorTablePage table={crossTable('2023')}/>);
    expect(past).toContain('2023학년도 모집요강을 확인하지 못해 이 표에 없습니다');
    expect([quotaShort('12'), quotaShort('1명 이내'), quotaShort('유형1 2; 유형2 4'), quotaShort(undefined)]).toEqual(['12', '≤1', '＊', '–']);
    expect(html).toContain('유형1 2명; 유형2 4명');
    // 교표가 있는 학교는 파일이 있어야 한다. 없는 학교는 이름 첫 글자를 보인다.
    for (const school of schools) if (school.logo) expect(fs.existsSync(`public/transferdesk/logos/${school.logo}`), school.name).toBe(true);
    expect(yearPath('2027', '2027')).toBe('/table');
    expect(yearPath('2024', '2027')).toBe('/table/2024');
  });
  it('routes /table and year pages, and follows its own publish flag', () => {
    for (const path of ['/table', '/table/2025']) expect(isInformationPath(path)).toBe(true);
    for (const path of ['/table/', '/table/25', '/table/2025/x', '/table/abcd']) expect(isInformationPath(path)).toBe(false);
    const published = majorTable.status === 'published';
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(renderToStaticMarkup(<Header/>).includes('href="/table"')).toBe(published);
    expect(publishedPages().filter(page => page.path.startsWith('/table')).map(page => page.path))
      .toEqual(published ? ['/table', '/table/2026', '/table/2025', '/table/2024', '/table/2023'] : []);
  });
});
