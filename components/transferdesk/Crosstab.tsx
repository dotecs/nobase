import type { ReactNode } from 'react';
import { crosstab, majorTable, schools } from '@/content/transferdesk/crosstab/meta';
import type { Admission, Competition, PivotRow, Requirement, SchoolData, SubjectGroup } from '@/lib/transferdesk/crosstab';
import { ADMISSIONS, TOTAL_UNIT, withUnit } from '@/lib/transferdesk/crosstab';
import { contentVisible, href, settings } from '@/lib/transferdesk/settings';
import { Breadcrumb, FreeLessons } from './Shared';
import styles from './transferdesk.module.css';

const NONE = new Set(['없음', '해당 없음']);
const INDEX = { title: '학교별 전형', path: '/univ' };

function Caution({ checked }: { checked: string }) {
  return <div className={styles.noticeIntro}>
    <p>대학이 운영하는 페이지가 아닙니다. 모집요강에 적힌 내용을 옮겨 적은 것이라 옮기는 과정에서 틀릴 수 있습니다. 지원 전에는 그해 대학의 모집요강을 직접 확인하세요.</p>
    <p className={styles.muted}>기준 {crosstab.year}학년도 모집요강 · 마지막으로 확인한 날 {checked}</p>
  </div>;
}
function Cell({ label, children }: { label: string; children: ReactNode }) {
  return <td><span className={styles.cellLabel} aria-hidden="true">{label}</span><span>{children}</span></td>;
}

/** 괄호 안의 쌍반점은 그대로 두고 바깥 쌍반점에서만 나눈다. */
export function splitClauses(text: string): string[] {
  const parts: string[] = [];
  let depth = 0, current = '';
  for (const ch of text) {
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ';' && depth === 0) { parts.push(current.trim()); current = ''; } else current += ch;
  }
  parts.push(current.trim());
  return parts.filter(Boolean);
}

function certText(row: Requirement) {
  if (NONE.has(row.cert_kind_min) && row.cert_use === '없음') return '없음';
  if (row.cert_use === '없음') return row.cert_kind_min;
  return row.cert_kind_min === '요강에 없음' ? `${row.cert_use} (종류와 최저 기준은 요강에 없음)` : `${row.cert_kind_min} (쓰이는 곳: ${row.cert_use})`;
}
/** 어느 줄에 해당하는지를 전형·계열 이름으로 줄여 말한다. 줄일 수 없으면 모집단위 이름을 모두 적는다. */
function groupScope(rows: Requirement[], all: Requirement[]): string | undefined {
  if (rows.length === all.length) return '모든 모집단위';
  const picked = new Set(rows);
  const ways: ((row: Requirement) => string)[] = [
    row => row.admission_type, row => row.track, row => `${row.campus}캠퍼스`, row => `${row.admission_type} ${row.track}`,
    row => row.college, row => `${row.campus}캠퍼스 ${row.track}`, row => `${row.admission_type} ${row.college}`,
  ];
  for (const way of ways) {
    const groups = new Map<string, Requirement[]>();
    for (const row of all) groups.set(way(row), [...(groups.get(way(row)) ?? []), row]);
    const full = [...groups].filter(([key, members]) => !key.includes('요강에 없음') && members.every(member => picked.has(member)));
    if (full.reduce((sum, [, members]) => sum + members.length, 0) === rows.length) return full.map(([key]) => key).join(', ');
  }
}
export function scopeLabel(rows: Requirement[], all: Requirement[]): string {
  const grouped = groupScope(rows, all);
  if (grouped) return grouped;
  const types = new Set(rows.map(row => row.admission_type));
  const names = [...new Set(rows.map(row => row.unit))].join(', ');
  return types.size === 1 ? `${rows[0].admission_type} ${names}` : names;
}
function variants(rows: Requirement[], text: (row: Requirement) => string) {
  const map = new Map<string, Requirement[]>();
  for (const row of rows) map.set(text(row), [...(map.get(text(row)) ?? []), row]);
  return [...map].map(([key, members]) => ({ key, members, scope: scopeLabel(members, rows) }));
}

export function UnivIndexPage({ list }: { list: SchoolData[] }) {
  const checked = list.map(item => item.guide.checked).sort().at(-1)!;
  const span = (years: string[]) => years.length === 0 ? '없음' : years.length === 1 ? years[0] : `${years[0]}~${years.at(-1)}`;
  return <main id="td-main" className={styles.wide}><Breadcrumb title={INDEX.title}/>
    <h1>학교별 편입 전형</h1>
    <p className={styles.intro}>모집요강에 흩어져 있는 내용을 학교와 모집단위마다 같은 순서로 옮겨 적었습니다. 필기 과목, 전형 방식, 공인 성적, 모집인원과 지난 경쟁률을 한 틀로 볼 수 있습니다.</p>
    <Caution checked={checked}/>
    <section className={styles.noticeSection} aria-label="학교 목록"><div className={styles.tableWrap}><table className={styles.cardTable}>
      <caption>학교 {list.length}곳 · 가나다순</caption>
      <thead><tr>{['학교', '모집단위·전형', '모집인원 자료', '경쟁률 자료'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{list.map(item => <tr key={item.school.slug}>
        <th scope="row"><a href={href(`/univ/${item.school.slug}`)}>{item.school.name}</a></th>
        <Cell label="모집단위·전형">{item.requirements.length}줄</Cell>
        <Cell label="모집인원 자료">{span(item.quotaYears)}학년도</Cell>
        <Cell label="경쟁률 자료">{item.competitionYears.length ? `${span(item.competitionYears)}학년도` : '없음'}</Cell>
      </tr>)}</tbody>
    </table></div>
    <p className={styles.muted}>한 줄은 모집단위 하나의 전형 하나(일반편입 또는 학사편입)입니다. 자료가 없는 학년도는 대학의 공개 자료를 확인하지 못한 해입니다.</p></section>
    <section className={styles.noticeSection}><h2>다르게 찾기</h2><p><a href={href('/exam-subjects')}>필기 과목 조합으로 찾기 →</a></p>{contentVisible(majorTable.status) && <p><a href={href('/table')}>대학 × 학과 교차표로 보기 →</a></p>}</section>
    <section className={styles.noticeSection}><h2>읽는 법</h2>
      <p>대학과 공공기관이 공개한 자료만 옮깁니다. 요강에 없는 내용은 “요강에 없음”이라고 적습니다.</p>
      <p>모집인원과 경쟁률은 대학이 적은 숫자만 싣습니다. 환승안내소가 계산해 넣거나 숫자에 해석을 붙이지 않습니다.</p>
      {settings.contact && <a href={`mailto:${settings.contact}`}>틀린 내용 알려 주기</a>}
    </section>
    <FreeLessons campaign="univ"/>
  </main>;
}

function unitName(row: { campus: string; college: string; unit: string }, multiCampus: boolean) {
  const where = [multiCampus ? `${row.campus}캠퍼스` : '', row.college === '요강에 없음' ? '' : row.college].filter(Boolean).join(' · ');
  return <>{row.unit === TOTAL_UNIT ? '전형 전체' : row.unit}{where && row.unit !== TOTAL_UNIT && <small className={styles.sub}>{where}</small>}</>;
}
type UnitRow = { campus: string; college: string; unit: string; byType: Partial<Record<Admission, Requirement>> };
function unitRows(rows: Requirement[]): UnitRow[] {
  const map = new Map<string, UnitRow>();
  for (const row of rows) {
    const key = [row.campus, row.college, row.unit].join('|');
    let entry = map.get(key);
    if (!entry) map.set(key, entry = { campus: row.campus, college: row.college, unit: row.unit, byType: {} });
    entry.byType[row.admission_type] = row;
  }
  return [...map.values()];
}
/** 일반편입과 학사편입의 값이 같으면 한 번, 다르면 전형을 붙여 두 줄로 적는다. */
function both(row: UnitRow, text: (row: Requirement) => string) {
  const values = ADMISSIONS.filter(type => row.byType[type]).map(type => [type, text(row.byType[type]!)] as const);
  if (new Set(values.map(([, value]) => value)).size === 1) return values[0][1];
  return <>{values.map(([type, value]) => <span className={styles.line} key={type}><small>{type.slice(0, 2)}</small> {value}</span>)}</>;
}
/** "2" → "2명", "유형1 2; 유형2 1" → "유형1 2명; 유형2 1명". "1명 이내"는 그대로. */
export const peopleText = (quota: string) => quota.replace(/(\d+)(?=;|$)/g, '$1명');
const people = (row?: Requirement) => !row ? <span className={styles.muted} aria-label="모집하지 않음">–</span> : peopleText(row.quota);
function RequirementTable({ data }: { data: SchoolData }) {
  const multi = data.campuses.length > 1;
  const rows = unitRows(data.requirements);
  return <div className={styles.tableWrap}><table className={`${styles.cardTable} ${styles.dense}`}>
    <caption>{crosstab.year}학년도 {data.school.name} · 모집단위 {rows.length}곳</caption>
    <thead><tr>{['모집단위', '계열', '일반편입', '학사편입', '필기 과목', '공인 성적'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
    <tbody>{rows.map((row, index) => <tr key={index}>
      <th scope="row">{unitName(row, multi)}</th>
      <Cell label="계열">{both(row, r => r.track)}</Cell>
      <Cell label="일반편입">{people(row.byType['일반편입'])}</Cell>
      <Cell label="학사편입">{people(row.byType['학사편입'])}</Cell>
      <Cell label="필기 과목">{both(row, r => r.exam_subjects)}</Cell>
      <Cell label="공인 성적">{both(row, certText)}</Cell>
    </tr>)}</tbody>
  </table></div>;
}
function Methods({ data }: { data: SchoolData }) {
  const stage = variants(data.requirements, row => NONE.has(row.stage1_multiple) ? row.stages : `${row.stages}\n1단계 선발: ${withUnit(row.stage1_multiple, '배수')}`);
  const math = variants(data.requirements.filter(row => ![row.math_scope, row.math_questions, row.math_minutes].every(value => NONE.has(value))),
    row => `범위: ${row.math_scope}\n문항: ${withUnit(row.math_questions, '문항')}\n시간: ${withUnit(row.math_minutes, '분')}`);
  const card = (item: { key: string; scope: string }, index: number) => <div className={styles.method} key={index}>
    <h4>{item.scope}</h4>{item.key.split('\n').map((line, i) => <p key={i}>{line}</p>)}
  </div>;
  return <>
    <h3 id="methods">전형 방식</h3><div className={styles.methods}>{stage.map(card)}</div>
    <h3>수학 시험</h3>
    {math.length ? <div className={styles.methods}>{math.map(card)}</div> : <p>이 학교의 {crosstab.year}학년도 요강에는 필기시험 과목으로 수학이 없습니다.</p>}
  </>;
}

function Eligibility({ data }: { data: SchoolData }) {
  const groups = ADMISSIONS.flatMap(type => {
    const all = data.requirements.filter(row => row.admission_type === type);
    const byText = new Map<string, Requirement[]>();
    for (const row of all) byText.set(row.other_conditions, [...(byText.get(row.other_conditions) ?? []), row]);
    return [...byText].map(([text, rows]) => ({ type, text, rows, scope: groupScope(rows, all) }));
  });
  return <>{groups.map((group, index) => {
    const names = group.rows.map(row => row.unit);
    const scope = group.scope === '모든 모집단위' ? `모집단위 ${names.length}곳 모두` : group.scope ?? (names.length > 3 ? `${names.slice(0, 3).join(', ')} 등 ${names.length}곳` : names.join(', '));
    const clauses = splitClauses(group.text);
    return <details className={styles.fold} key={index}><summary>{group.type} · {scope}</summary>
      {!group.scope && names.length > 3 && <p className={styles.muted}>해당 모집단위: {names.join(', ')}</p>}
      {clauses.length > 1 ? <ul>{clauses.map((clause, i) => <li key={i}>{clause}</li>)}</ul> : <p>{group.text}</p>}
    </details>;
  })}</>;
}

function expectedYears() { return Array.from({ length: 5 }, (_, i) => String(crosstab.year - 4 + i)); }
function Missing({ years, what }: { years: string[]; what: string }) {
  const missing = expectedYears().filter(y => !years.includes(y));
  return missing.length ? <p className={styles.muted}>{what} 자료를 확인하지 못한 학년도: {missing.join(', ')}</p> : null;
}
function PivotTable({ caption, years, rows, multi, render }: { caption: string; years: string[]; rows: PivotRow[]; multi: boolean; render: (value: PivotRow['cells'][string]) => ReactNode }) {
  return <div className={styles.scroll} role="region" aria-label={caption} tabIndex={0}><table className={styles.pivot}>
    <caption>{caption}</caption>
    <thead><tr><th scope="col">모집단위</th>{years.map(y => <th key={y} scope="col">{y}</th>)}</tr></thead>
    <tbody>{rows.map(row => <tr key={row.key} data-total={row.total || undefined}>
      <th scope="row">{unitName(row, multi)}</th>
      {years.map(y => <td key={y}>{row.cells[y] === undefined ? <span className={styles.muted} aria-label="없음">–</span> : render(row.cells[y])}</td>)}
    </tr>)}</tbody>
  </table></div>;
}
function ratioCell(value: PivotRow['cells'][string]) {
  const row = value as Competition;
  const numeric = /^\d/.test(row.ratio);
  const detail = /^\d+$/.test(row.quota) ? `지원 ${row.applicants} · 모집 ${row.quota}` : `지원 ${row.applicants}`;
  return numeric ? <>{row.ratio}<small className={styles.sub}>{detail}</small></> : <small>{detail}</small>;
}

export function UnivPage({ data }: { data: SchoolData }) {
  const multi = data.campuses.length > 1;
  const { school } = data;
  return <main id="td-main" className={styles.wide}><Breadcrumb title={school.name} parent={INDEX}/>
    <h1>{school.name} 편입 전형</h1>
    <p className={styles.intro}>{school.full} {crosstab.year}학년도 편입학 모집요강에서 모집단위마다 무엇을 보고 몇 명을 뽑는지 옮겨 적었습니다.</p>
    <Caution checked={data.guide.checked}/>
    <nav className={styles.tags} aria-label="이 페이지의 내용">
      <a href="#requirements">모집단위별 전형</a><a href="#methods">전형 방식</a><a href="#eligibility">지원 자격</a><a href="#quota">모집인원</a><a href="#competition">지난 경쟁률</a><a href="#sources">출처</a>
    </nav>
    <section id="requirements" className={styles.noticeSection}><h2>모집단위별 전형</h2>
      <p className={styles.muted}>근거: <a href={data.guide.url}>{data.guide.title} ↗</a></p>
      <RequirementTable data={data}/>
      <Methods data={data}/>
    </section>
    <section id="eligibility" className={styles.noticeSection}><h2>지원 자격</h2>
      <p className={styles.muted}>요강의 지원 자격을 줄여 옮긴 것입니다. 눌러서 펼칩니다.</p>
      <Eligibility data={data}/>
    </section>
    <section id="quota" className={styles.noticeSection}><h2>모집인원</h2>
      <p className={styles.muted}>학년도별 모집요강에 적힌 숫자입니다. –는 그해 표에 그 이름의 모집단위가 없다는 뜻입니다. 이름이 바뀐 모집단위는 이어 붙이지 않고 따로 적었습니다.</p>
      {data.quota.map(table => <PivotTable key={table.type} caption={`${school.name} ${table.type} 모집인원`} years={table.years} rows={table.rows} multi={multi} render={value => peopleText(String(value))}/>)}
      <Missing years={data.quotaYears} what="모집인원"/>
    </section>
    <section id="competition" className={styles.noticeSection}><h2>지난 경쟁률</h2>
      {data.competition.length ? <>
        <p className={styles.muted}>대학이 원서접수를 마감하고 공개한 숫자입니다. 경쟁률이 없는 칸은 대학이 지원 인원만 공개한 경우이고, 환승안내소가 계산해 넣지 않습니다.</p>
        {data.competition.map(table => <PivotTable key={table.type} caption={`${school.name} ${table.type} 경쟁률`} years={table.years} rows={table.rows} multi={multi} render={ratioCell}/>)}
        <Missing years={data.competitionYears} what="경쟁률"/>
      </> : <p>이 학교의 지난 경쟁률은 대학의 공개 자료를 확인하지 못해 싣지 않았습니다.</p>}
    </section>
    <section id="sources" className={`${styles.noticeSection} ${styles.sources}`}><h2>출처와 확인 날짜</h2>
      <ul>{data.sources.map(source => <li key={source.source_id}><a href={source.url}>{source.title} ↗</a> <small>{source.kind} · {source.checked} 확인</small></li>)}</ul>
    </section>
    <p><a href={href('/univ')}>← 다른 학교 보기</a></p>
    <FreeLessons campaign="univ"/>
  </main>;
}

export function ExamSubjectsPage({ groups, checked }: { groups: SubjectGroup[]; checked: string }) {
  const multiCampus = (name: string, units: { campus: string }[]) => new Set(units.map(u => u.campus)).size > 1 || ['경희대', '중앙대', '성균관대'].includes(name);
  const only = (types: Admission[]) => types.length === 1 ? ` (${types[0].slice(0, 2)})` : '';
  return <main id="td-main" className={styles.wide}><Breadcrumb title="필기 과목으로 찾기" parent={INDEX}/>
    <h1>필기 과목 조합으로 찾기</h1>
    <p className={styles.intro}>{crosstab.year}학년도 모집요강의 필기 과목을 조합별로 묶었습니다. 학교 {schools.length}곳의 모집단위가 들어 있습니다.</p>
    <Caution checked={checked}/>
    <nav className={styles.tags} aria-label="과목 조합">{groups.map(group => <a key={group.id} href={`#${group.id}`}>{group.label} <small>{group.rows}</small></a>)}</nav>
    {groups.map(group => <section id={group.id} className={styles.noticeSection} key={group.id}>
      <h2>{group.label}</h2>
      <div className={styles.tableWrap}><table className={`${styles.cardTable} ${styles.schoolFirst}`}>
        <caption>{group.label} · 모집단위·전형 {group.rows}줄</caption>
        <thead><tr><th scope="col">학교</th><th scope="col">모집단위</th></tr></thead>
        <tbody>{group.schools.map(({ school, units }) => <tr key={school.slug}>
          <th scope="row"><a href={href(`/univ/${school.slug}`)}>{school.name}</a></th>
          <Cell label="모집단위">{units.map((unit, i) => <span key={i}>{i > 0 && ', '}{unit.unit}{multiCampus(school.name, units) ? `[${unit.campus}]` : ''}{only(unit.types)}</span>)}</Cell>
        </tr>)}</tbody>
      </table></div>
    </section>)}
    <section className={styles.noticeSection}><h2>읽는 법</h2>
      <p>묶는 기준은 환승안내소가 정한 것입니다. 요강의 과목 이름으로 나눴고, 경제수학은 수학에, 영어논술은 논술에 넣었습니다.</p>
      <p>필기를 보지 않는 선발 방식이 함께 있는 모집단위는 필기를 보는 쪽으로 넣었습니다. (일반)과 (학사)는 그 전형에서만 이 조합이라는 뜻입니다.</p>
      <p>과목별 비중과 문항 수는 <a href={href('/univ')}>학교별 전형</a>에 있습니다.</p>
    </section>
    <FreeLessons campaign="exam-subjects"/>
  </main>;
}
