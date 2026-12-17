import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { crosstab, schools, type School } from '@/content/transferdesk/crosstab/meta';

/** 빈칸을 두지 않는 것이 자료의 규칙이다. 빈칸이 있으면 빌드에서 멈춘다. */
const cell = z.string().min(1);
const admission = z.enum(['일반편입', '학사편입']);
const year = z.string().regex(/^20\d{2}$/);
const requirementSchema = z.object({
  school: cell, campus: cell, year, college: cell, unit: cell, track: cell, admission_type: admission, quota: cell,
  stages: cell, stage1_multiple: cell, exam_subjects: cell, math_scope: cell, math_questions: cell, math_minutes: cell,
  cert_kind_min: cell, cert_use: z.enum(['지원 자격', '1단계 전형 요소', '점수 반영', '필수 제출', '선택 제출', '없음']),
  other_conditions: cell, source_id: cell, page: cell, confidence: cell, note: z.string(),
});
const quotaSchema = z.object({
  school: cell, campus: cell, year, admission_type: admission, college: cell, unit: cell, quota: cell,
  source_id: cell, page: cell, confidence: cell, note: z.string(),
});
const competitionSchema = z.object({
  school: cell, campus: cell, year, admission_type: admission, college: cell, unit: cell, quota: cell,
  applicants: cell, ratio: cell, final: z.enum(['최종', '구분 없음', '마감 전 집계']),
  source_id: cell, page: cell, confidence: cell, note: z.string(),
});
const sourceSchema = z.object({
  source_id: cell, school: cell, year, kind: z.enum(['모집요강', '경쟁률 공지', '경쟁률', '입시결과', '공공 공시']), title: cell, url: z.url(),
  file_name: z.string(), published: z.string(), checked: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), note: z.string(),
});
export type Requirement = z.infer<typeof requirementSchema>;
export type Quota = z.infer<typeof quotaSchema>;
export type Competition = z.infer<typeof competitionSchema>;
export type Source = z.infer<typeof sourceSchema>;
export type Admission = z.infer<typeof admission>;
export const ADMISSIONS: Admission[] = ['일반편입', '학사편입'];
/** 경쟁률 표의 총계 줄. 모집단위가 아니므로 모집단위 줄과 섞거나 더하지 않는다. */
export const TOTAL_UNIT = '(전형 전체)';
export const isTotal = (unit: string) => unit === TOTAL_UNIT;
/** 근거 그림과 대조하지 못해 공개를 미룬 줄. 값은 싣지 않고 어느 줄인지만 둔다. */
const pendingSchema = z.object({ file: z.enum(['requirements', 'quota', 'competition']), school: cell, campus: cell, year, admission_type: admission, college: cell, unit: cell, source_id: cell, page: cell, reason: cell });
export type Pending = z.infer<typeof pendingSchema>;
/** 검수하면서 골라 적은 알아 둘 점. 수집 기록(note)을 그대로 내보이지 않고 여기 적은 것만 화면에 낸다. */
const displayNoteSchema = z.object({ school: cell, section: z.enum(['requirements', 'quota', 'competition']), text: cell, source_id: cell, page: z.string() });
export type DisplayNote = z.infer<typeof displayNoteSchema>;
/** "대구캠퍼스" → "대구캠퍼스", "죽전" → "죽전캠퍼스". 확인하지 못한 캠퍼스는 그대로 적는다. */
export const campusLabel = (campus: string) => /캠퍼스$|^확인 못 함$|^전체$/.test(campus) ? (campus === '확인 못 함' ? '캠퍼스 확인 못 함' : campus === '전체' ? '캠퍼스 구분 없음' : campus) : `${campus}캠퍼스`;
/** 원문의 "9.44 : 1"에서 ": 1"만 뗀다. 값은 바꾸지 않는다. */
export const ratioText = (ratio: string) => ratio.replace(/\s*:\s*1(?=;|$)/g, '');
export const NO_RATIO = '원문에 없음';

/** 따옴표와 줄바꿈을 지키는 CSV 읽기. 새 의존성을 들이지 않으려고 직접 둔다. */
export function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [], field = '', quoted = false;
  const source = text.replace(/^﻿/, '');
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field === '') quoted = true;
    else if (ch === ',') { row.push(field); field = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && source[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else field += ch;
  }
  if (quoted) throw new Error('Unterminated CSV quote');
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  const [header, ...body] = rows;
  if (!header) throw new Error('Empty CSV');
  return body.map((values, index) => {
    if (values.length !== header.length) throw new Error(`CSV row ${index + 2}: expected ${header.length} cells, got ${values.length}`);
    return Object.fromEntries(header.map((name, i) => [name, values[i]]));
  });
}

/** 경쟁률 표와 요강은 같은 모집단위를 가운뎃점·띄어쓰기만 다르게 적는다. 견줄 때는 이 열쇠를 쓴다. */
export const unitKey = (unit: string) => unit.replace(/[·ㆍ‧.\s]/g, '');

const SUBJECTS: [string, RegExp][] = [
  ['수학', /수학/], ['영어', /영어(?!논술)/], ['물리', /물리/], ['화학', /화학/], ['생물', /생물|생명과학/],
  ['지구과학', /지구과학/], ['정보', /정보/], ['통계', /통계/], ['논술', /논술/], ['실기', /실기/],
];
export const NO_WRITTEN = '필기시험 없음';
/** 정해 둔 과목 이름에 들지 않는 필기(전공 과목, 제2외국어 등). */
export const OTHER_WRITTEN = '전공·그 밖';
/**
 * 요강의 필기 과목 칸에서 과목 이름만 뽑는다. 환승안내소가 정한 묶음이다.
 * 필기를 보지 않는 길(우선선발, 유형2)이 함께 적힌 칸은 필기를 보는 쪽으로 센다.
 */
export function subjectsOf(examSubjects: string): string[] {
  const written = examSubjects.split(';').map(part => part.trim())
    .filter(part => part && part !== '없음' && !/필기 없음|필답고사 없음/.test(part)).join('; ');
  const found = SUBJECTS.filter(([, pattern]) => pattern.test(written)).map(([name]) => name);
  // 필기가 적혀 있는데 아는 과목 이름이 없으면 '필기 없음'이 아니라 전공·그 밖이다.
  return found.length ? found : written ? [OTHER_WRITTEN] : [NO_WRITTEN];
}
export function subjectLabel(subjects: string[]): string {
  if (subjects[0] === NO_WRITTEN || subjects[0] === OTHER_WRITTEN) return subjects[0];
  return subjects.length === 1 ? `${subjects[0]}만` : subjects.join(' + ');
}

/** 숫자만 적힌 칸에 단위를 붙인다. "7" → "7배수", "60(영어와 합쳐)" → "60분(영어와 합쳐)". */
export function withUnit(value: string, suffix: string): string {
  return value.replace(/^(\d+)(?=$|\()/, `$1${suffix}`).replace(/(\d)$/, `$1${suffix}`);
}

const root = path.join(process.cwd(), 'content/transferdesk/crosstab');
/** 1차(열 학교)는 폴더 바로 아래, 2차는 batch2/ 에 있다. 두 벌을 이어 읽는다. */
const FOLDERS = ['', 'batch2'];
function read<T>(name: string, schema: z.ZodType<T>, folders = FOLDERS): T[] {
  return folders.flatMap(folder => readOne(path.join(folder, name), schema));
}
function readOne<T>(name: string, schema: z.ZodType<T>): T[] {
  return parseCsv(fs.readFileSync(path.join(root, `${name}.csv`), 'utf8')).map((row, index) => {
    const parsed = schema.safeParse(row);
    if (!parsed.success) throw new Error(`${name}.csv row ${index + 2}: ${parsed.error.issues.map(issue => `${issue.path.join('.')} ${issue.message}`).join('; ')}`);
    return parsed.data;
  });
}

export type Crosstab = { requirements: Requirement[]; quota: Quota[]; competition: Competition[]; sources: Source[]; pending: Pending[]; notes: DisplayNote[] };
export function validateCrosstab(data: Crosstab) {
  const names = new Set(schools.map(school => school.name));
  const sourceIds = new Set<string>();
  for (const source of data.sources) {
    if (sourceIds.has(source.source_id)) throw new Error(`Duplicate source: ${source.source_id}`);
    sourceIds.add(source.source_id);
  }
  const check = (name: string, rows: { school: string; campus: string; year: string; admission_type: string; college: string; unit: string; source_id: string }[]) => {
    const keys = new Set<string>();
    for (const row of rows) {
      if (!names.has(row.school)) throw new Error(`${name}: unknown school ${row.school}`);
      if (!sourceIds.has(row.source_id)) throw new Error(`${name}: unknown source ${row.source_id}`);
      const key = [row.school, row.campus, row.year, row.admission_type, row.college, row.unit].join('|');
      if (keys.has(key)) throw new Error(`${name}: duplicate row ${key}`);
      keys.add(key);
    }
  };
  check('requirements', data.requirements);
  check('quota', data.quota);
  check('competition', data.competition);
  for (const row of data.requirements) if (Number(row.year) !== crosstab.year) throw new Error(`requirements: unexpected year ${row.year}`);
  for (const row of data.competition) {
    // 경쟁률은 대학이 적은 값만 옮긴다. 숫자가 하나도 없으면 "원문에 없음"이어야 한다.
    if (!/\d/.test(row.ratio) && row.ratio !== NO_RATIO) throw new Error(`competition: bad ratio ${row.ratio}`);
  }
  // 공개하는 줄은 모두 근거 그림과 대조한 줄이어야 한다. 대조하지 못한 줄은 pending.csv로 뺀다.
  for (const [name, rows] of [['requirements', data.requirements], ['quota', data.quota], ['competition', data.competition]] as const)
    for (const row of rows) if (row.confidence !== '그림 대조함') throw new Error(`${name}: unverified row ${row.school} ${row.year} ${row.unit}`);
  for (const note of data.notes) if (!names.has(note.school) || !sourceIds.has(note.source_id)) throw new Error(`notes: unknown school or source ${note.school} ${note.source_id}`);
  for (const row of data.pending) if (!names.has(row.school)) throw new Error(`pending: unknown school ${row.school}`);
  for (const school of schools) if (![data.requirements, data.quota, data.competition].some(rows => rows.some(row => row.school === school.name))) throw new Error(`school without data: ${school.name}`);
}

let cache: Crosstab | undefined;
export function loadCrosstab(): Crosstab {
  if (cache) return cache;
  const data = {
    requirements: read('requirements', requirementSchema), quota: read('quota', quotaSchema),
    competition: read('competition', competitionSchema), sources: read('sources', sourceSchema),
    pending: read('pending', pendingSchema, ['batch2']),
    notes: z.array(displayNoteSchema).parse(JSON.parse(fs.readFileSync(path.join(root, 'review/notes.json'), 'utf8'))),
  };
  validateCrosstab(data);
  return cache = data;
}

type Row = { campus: string; college: string; unit: string; year: string; admission_type: Admission; source_id: string };
export type PivotRow<T> = { key: string; campus: string; college: string; unit: string; total: boolean; cells: Record<string, T | undefined> };
/**
 * 모집단위 × 학년도 표를 만든다. 줄의 순서와 이름은 가장 최근 학년도의 표기를 따른다.
 * 이름이 바뀐 모집단위는 이어 붙이지 않는다. 가운뎃점·띄어쓰기만 다른 것은 같은 줄로 본다.
 */
function pivot<T extends Row>(rows: T[]): { years: string[]; rows: PivotRow<T>[] } {
  const years = [...new Set(rows.map(row => row.year))].sort();
  const byKey = new Map<string, PivotRow<T>>();
  const keyCount = new Map<string, number>();
  for (const row of rows) {
    const base = `${row.year}|${row.campus}|${unitKey(row.unit)}`;
    keyCount.set(base, (keyCount.get(base) ?? 0) + 1);
  }
  for (const y of [...years].reverse()) for (const row of rows.filter(r => r.year === y)) {
    // 같은 해에 같은 이름이 두 단과대에 있으면 단과대까지 넣어 가른다.
    const clash = (keyCount.get(`${row.year}|${row.campus}|${unitKey(row.unit)}`) ?? 0) > 1;
    const key = `${row.campus}|${unitKey(row.unit)}${clash ? `|${unitKey(row.college)}` : ''}`;
    let entry = byKey.get(key);
    if (!entry) byKey.set(key, entry = { key, campus: row.campus, college: row.college, unit: row.unit, total: isTotal(row.unit), cells: {} });
    entry.cells[row.year] = row;
  }
  const list = [...byKey.values()];
  return { years, rows: [...list.filter(row => !row.total), ...list.filter(row => row.total)] };
}
export type Pivot<T> = { type: Admission; campus?: string; years: string[]; rows: PivotRow<T>[]; sources: { year: string; source: Source }[] };
/** 전형별로, 캠퍼스가 여럿이면 캠퍼스별로도 표를 나눈다. 다른 캠퍼스의 같은 이름 모집단위가 섞이지 않게 한다. */
function pivots<T extends Row>(rows: T[], sources: Source[]): Pivot<T>[] {
  return ADMISSIONS.flatMap(type => {
    const mine = rows.filter(row => row.admission_type === type);
    const campuses = [...new Set(mine.map(row => row.campus))];
    const groups: [string | undefined, T[]][] = campuses.length > 1 ? campuses.map(campus => [campus, mine.filter(row => row.campus === campus)]) : [[undefined, mine]];
    return groups.filter(([, group]) => group.length).map(([campus, group]) => {
      const used = [...new Set(group.map(row => `${row.year}|${row.source_id}`))].sort();
      return { type, campus, ...pivot(group), sources: used.map(key => ({ year: key.slice(0, 4), source: sources.find(source => source.source_id === key.slice(5))! })) };
    });
  });
}

export type SchoolData = ReturnType<typeof schoolData>;
export function schoolData(school: School, data = loadCrosstab()) {
  const mine = <T extends { school: string }>(rows: T[]) => rows.filter(row => row.school === school.name);
  const requirements = mine(data.requirements), quota = mine(data.quota), competition = mine(data.competition);
  const sources = mine(data.sources);
  // 요건이 없는 학교(요강을 열지 못한 곳)도 있다. 그때 guide는 없다.
  const guide = requirements.length ? sources.find(source => source.kind === '모집요강' && Number(source.year) === crosstab.year) : undefined;
  if (requirements.length && !guide) throw new Error(`Missing ${crosstab.year} guide source: ${school.name}`);
  const pending = mine(data.pending);
  return {
    school, requirements, sources, guide, pending,
    notes: mine(data.notes),
    /** 이 학교의 자료를 마지막으로 원문에서 확인한 날 */
    checked: sources.map(source => source.checked).sort().at(-1)!,
    campuses: [...new Set([...requirements, ...quota, ...competition].map(row => row.campus))],
    quota: pivots(quota, sources),
    competition: pivots(competition, sources),
    quotaYears: [...new Set(quota.map(row => row.year))].sort(),
    competitionYears: [...new Set(competition.map(row => row.year))].sort(),
  };
}
export const schoolBySlug = (slug: string) => schools.find(school => school.slug === slug);

export type SubjectGroup = { subjects: string[]; label: string; id: string; rows: number; schools: { school: School; all: boolean; units: { campus: string; unit: string; types: Admission[] }[] }[] };
/** 필기 과목 조합별로 모집단위를 묶는다. */
export function subjectGroups(data = loadCrosstab()): SubjectGroup[] {
  const order = SUBJECTS.map(([name]) => name);
  const groups = new Map<string, SubjectGroup>();
  for (const row of data.requirements) {
    const subjects = subjectsOf(row.exam_subjects);
    const label = subjectLabel(subjects);
    let group = groups.get(label);
    if (!group) groups.set(label, group = { subjects, label, id: `subjects-${groups.size + 1}`, rows: 0, schools: [] });
    group.rows++;
    const school = schools.find(s => s.name === row.school)!;
    let entry = group.schools.find(s => s.school === school);
    if (!entry) group.schools.push(entry = { school, all: false, units: [] });
    let unit = entry.units.find(u => u.campus === row.campus && u.unit === row.unit);
    if (!unit) entry.units.push(unit = { campus: row.campus, unit: row.unit, types: [] });
    if (!unit.types.includes(row.admission_type)) unit.types.push(row.admission_type);
  }
  const rank = (group: SubjectGroup) => group.subjects[0] === NO_WRITTEN ? 99 : group.subjects[0] === OTHER_WRITTEN ? 98 : order.indexOf(group.subjects[0]);
  const sorted = [...groups.values()].sort((a, b) => rank(a) - rank(b) || a.subjects.length - b.subjects.length || a.label.localeCompare(b.label, 'ko'));
  // 그 학교의 모집단위가 모두 이 조합이면 이름을 늘어놓지 않고 '모든 모집단위'라고 적는다.
  const totals = new Map<string, Set<string>>();
  for (const row of data.requirements) totals.set(row.school, (totals.get(row.school) ?? new Set()).add(`${row.campus}|${row.unit}`));
  sorted.forEach((group, index) => {
    for (const entry of group.schools) entry.all = entry.units.length === totals.get(entry.school.name)!.size && entry.units.every(unit => unit.types.length === data.requirements.filter(row => row.school === entry.school.name && row.campus === unit.campus && row.unit === unit.unit).length);
    group.id = `subjects-${index + 1}`;
    group.schools.sort((a, b) => schools.indexOf(a.school) - schools.indexOf(b.school));
  });
  return sorted;
}
