import type { ReactNode } from 'react';
import { REGIONS, crosstab, majorTable, pendingSchools, schools } from '@/content/transferdesk/crosstab/meta';
import type { Admission, Competition, DisplayNote, Pending, Pivot, Quota, Requirement, SchoolData, Source, SubjectGroup } from '@/lib/transferdesk/crosstab';
import { ADMISSIONS, NO_RATIO, TOTAL_UNIT, campusLabel, ratioText, withUnit } from '@/lib/transferdesk/crosstab';
import { contentVisible, href, settings } from '@/lib/transferdesk/settings';
import { Breadcrumb, FreeLessons, SchoolLogo } from './Shared';
import styles from './transferdesk.module.css';

const NONE = new Set(['없음', '해당 없음']);
/** 단과대 칸이 이 값이면 원문에 단과대가 적혀 있지 않은 것이라 화면에 내지 않는다. */
const NO_COLLEGE = /^(요강|원문)에 없음$/;
const pages = (page: string) => `p.${page.replace(/\s*;\s*/g, ', ')}`;
const span = (years: string[]) => years.length === 0 ? '없음' : years.length === 1 ? years[0] : `${years[0]}~${years.at(-1)}`;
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
    row => row.admission_type, row => row.track, row => campusLabel(row.campus), row => `${row.admission_type} ${row.track}`,
    row => row.college, row => `${campusLabel(row.campus)} ${row.track}`, row => `${row.admission_type} ${row.college}`,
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

/** 학교 목록의 상태 칸. 자료가 없는 것을 '없음'으로 뭉뚱그리지 않고 무엇이 비었는지 적는다. */
function requirementState(item: SchoolData) {
  return item.requirements.length ? `확보 · ${item.requirements.length}줄` : <span className={styles.stateOff}>미확보</span>;
}
export function UnivIndexPage({ list }: { list: SchoolData[] }) {
  const checked = list.map(item => item.checked).sort().at(-1)!;
  const head = ['학교', `${crosstab.year} 전형 요건`, '모집인원 자료', '경쟁률 자료', '확인한 날'];
  return <main id="td-main" className={styles.wide}><Breadcrumb title={INDEX.title}/>
    <h1>학교별 편입 전형</h1>
    <p className={styles.intro}>모집요강에 흩어져 있는 내용을 학교와 모집단위마다 같은 순서로 옮겨 적었습니다. 필기 과목, 전형 방식, 공인 성적, 모집인원과 지난 경쟁률을 한 틀로 볼 수 있습니다.</p>
    <Caution checked={checked}/>
    <p className={styles.muted}>자료가 있는 학교 {list.length}곳을 실었습니다. 학교마다 확보한 범위가 다르니 아래 표의 칸을 확인하세요. 아직 자료가 없는 학교 {pendingSchools.length}곳은 <a href="#pending-schools">맨 아래</a>에 따로 적었습니다.</p>
    {REGIONS.map(region => {
      const items = list.filter(item => item.school.region === region);
      return <section className={styles.noticeSection} aria-label={`${region} 학교 목록`} key={region}><h2>{region}</h2><div className={styles.tableWrap}><table className={styles.cardTable}>
        <caption>{region} · 학교 {items.length}곳 · 가나다순</caption>
        <thead><tr>{head.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{items.map(item => <tr key={item.school.slug}>
          <th scope="row"><a className={styles.schoolLink} href={href(`/univ/${item.school.slug}`)}><SchoolLogo logo={item.school.logo} name={item.school.name}/>{item.school.name}</a></th>
          <Cell label={head[1]}>{requirementState(item)}</Cell>
          <Cell label="모집인원 자료">{item.quotaYears.length ? `${span(item.quotaYears)}학년도` : <span className={styles.stateOff}>미확보</span>}</Cell>
          <Cell label="경쟁률 자료">{item.competitionYears.length ? `${span(item.competitionYears)}학년도` : <span className={styles.stateOff}>미확보</span>}{item.pending.length > 0 && <small className={styles.sub}>검수 대기 {item.pending.length}줄</small>}</Cell>
          <Cell label="확인한 날">{item.checked}</Cell>
        </tr>)}</tbody>
      </table></div></section>;
    })}
    <p className={styles.muted}>전형 요건의 한 줄은 모집단위 하나의 전형 하나(일반편입 또는 학사편입)입니다. “미확보”는 대학의 공개 자료를 열지 못했다는 뜻이고, 모집하지 않거나 시험이 없다는 뜻이 아닙니다. 학년도 범위 안에서도 빠진 해가 있을 수 있고, 학교 페이지에 적었습니다.</p>
    <section className={styles.noticeSection}><h2>다르게 찾기</h2><p><a href={href('/exam-subjects')}>필기 과목 조합으로 찾기 →</a></p>{contentVisible(majorTable.status) && <p><a href={href('/table')}>대학 × 학과 교차표로 보기 →</a></p>}</section>
    <section id="pending-schools" className={styles.noticeSection}><h2>아직 자료가 없는 학교</h2>
      <p className={styles.muted}>아래 {pendingSchools.length}곳은 자료를 옮기지 못했습니다. 편입 모집이 없다는 뜻이 아닙니다. 대학의 모집요강을 직접 확인하세요.</p>
      <div className={styles.tableWrap}><table className={styles.cardTable}>
        <caption>학교 {pendingSchools.length}곳</caption>
        <thead><tr>{['학교', '권역', '상태', '까닭'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{pendingSchools.map(item => <tr key={item.name}>
          <th scope="row">{item.name}</th><Cell label="권역">{item.region}</Cell><Cell label="상태">{item.state}</Cell><Cell label="까닭">{item.reason}</Cell>
        </tr>)}</tbody>
      </table></div>
    </section>
    <section className={styles.noticeSection}><h2>읽는 법</h2>
      <p>대학과 공공기관이 공개한 자료만 옮깁니다. 요강에 없는 내용은 “요강에 없음”이라고 적습니다.</p>
      <p>모집인원과 경쟁률은 대학이 적은 숫자만 싣습니다. 환승안내소가 계산해 넣거나 숫자에 해석을 붙이지 않습니다. 여러 모집단위가 함께 쓰는 인원, 모집단위별 최대 인원은 대학이 적은 말 그대로 옮겼고 더해서 총원을 만들지 않았습니다.</p>
      {settings.contact && <a href={`mailto:${settings.contact}`}>틀린 내용 알려 주기</a>}
    </section>
    <FreeLessons campaign="univ"/>
  </main>;
}

function unitName(row: { campus: string; college: string; unit: string }, multiCampus: boolean) {
  const where = [multiCampus ? campusLabel(row.campus) : '', NO_COLLEGE.test(row.college) ? '' : row.college].filter(Boolean).join(' · ');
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
    <thead><tr>{['모집단위', '계열', '일반편입', '학사편입', '필기 과목', '공인 성적', '요강 쪽'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
    <tbody>{rows.map((row, index) => <tr key={index}>
      <th scope="row">{unitName(row, multi)}</th>
      <Cell label="계열">{both(row, r => r.track)}</Cell>
      <Cell label="일반편입">{people(row.byType['일반편입'])}</Cell>
      <Cell label="학사편입">{people(row.byType['학사편입'])}</Cell>
      <Cell label="필기 과목">{both(row, r => r.exam_subjects)}</Cell>
      <Cell label="공인 성적">{both(row, certText)}</Cell>
      <Cell label="요강 쪽"><small>{both(row, r => pages(r.page))}</small></Cell>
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
/** 표 아래에 학년도마다 어느 자료에서 옮겼는지 적는다. 자료 이름은 페이지 맨 아래 출처 목록으로 잇고, 밖으로 나가는 링크는 그 목록에만 둔다. 칸의 쪽 번호는 칸에 마우스를 올리면 나온다. */
function TableSources({ sources }: { sources: { year: string; source: Source }[] }) {
  return <ul className={styles.tableSources}>{sources.map(({ year, source }) => <li key={`${year}-${source.source_id}`}>
    <b>{year}</b> <a href={`#src-${source.source_id}`}>{source.title}</a> <small>{source.kind}{source.year !== year && ` · ${source.year}학년도 자료에 실린 ${year}학년도 표`} · {source.checked} 확인</small>
  </li>)}</ul>;
}
function PivotTable<T extends { page: string }>({ caption, table, multi, render }: { caption: string; table: Pivot<T>; multi: boolean; render: (value: T) => ReactNode }) {
  const { years, rows } = table;
  const body = <><div className={styles.scroll} role="region" aria-label={caption} tabIndex={0}><table className={styles.pivot}>
    <caption>{caption} · {rows.filter(row => !row.total).length}곳</caption>
    <thead><tr><th scope="col">모집단위</th>{years.map(y => <th key={y} scope="col">{y}</th>)}</tr></thead>
    <tbody>{rows.map(row => <tr key={row.key} data-total={row.total || undefined}>
      <th scope="row">{unitName(row, multi)}</th>
      {years.map(y => { const value = row.cells[y]; return <td key={y} title={value ? pages(value.page) : undefined}>{value && render(value)}</td>; })}
    </tr>)}</tbody>
  </table></div><TableSources sources={table.sources}/></>;
  // 줄이 많은 표는 접어 둔다.
  return rows.length > 40 ? <details className={styles.fold}><summary>{caption} · {rows.filter(row => !row.total).length}곳</summary>{body}</details> : body;
}
const lines = (text: string) => splitClauses(text).map((part, i) => <span className={styles.line} key={i}>{part}</span>);
function quotaCell(row: Quota) { const text = peopleText(row.quota); return text.includes(';') ? lines(text) : text; }
/** 경쟁률은 원문 값만 적는다. 원문에 없으면 지원 인원만 적고, 지원 인원도 없으면 없다고 적는다. */
function ratioCell(row: Competition) {
  const applicants = row.applicants === '-' ? '원문에 –로 적힘' : row.applicants;
  const detail = <small className={styles.sub}>{lines(`지원 ${applicants}; 모집 ${peopleText(row.quota)}`)}</small>;
  return row.ratio === NO_RATIO ? <><small className={styles.muted}>경쟁률 원문에 없음</small>{detail}</> : <>{lines(ratioText(row.ratio))}{detail}</>;
}
function Notes({ notes, sources }: { notes: DisplayNote[]; sources: Source[] }) {
  if (!notes.length) return null;
  return <div className={styles.noteBox}><h3>알아 둘 점</h3><ul>{notes.map((note, index) => {
    const source = sources.find(item => item.source_id === note.source_id);
    return <li key={index}>{note.text} {source && <small><a href={`#src-${source.source_id}`}>{source.title}</a>{note.page && ` ${pages(note.page)}`} · {source.checked} 확인</small>}</li>;
  })}</ul></div>;
}
function PendingRows({ pending }: { pending: Pending[] }) {
  if (!pending.length) return null;
  const groups = new Map<string, number>();
  const what = { requirements: '전형 요건', quota: '모집인원', competition: '경쟁률' };
  for (const row of pending) { const key = `${row.year}학년도 ${campusLabel(row.campus)} ${row.admission_type} ${what[row.file]}|${row.reason}`; groups.set(key, (groups.get(key) ?? 0) + 1); }
  return <div className={styles.noteBox}><h3>검수 대기</h3>
    <p>아래 줄은 원문끼리 어긋나거나 원문에서 뜻을 가릴 수 없어 싣지 않았습니다. 모집하지 않는다는 뜻이 아닙니다.</p>
    <ul>{[...groups].map(([key, count]) => <li key={key}>{key.split('|')[0]} {count}줄 <small>{key.split('|')[1]}</small></li>)}</ul>
  </div>;
}
const tableName = (school: string, table: { type: Admission; campus?: string }, what: string) => `${school} ${table.campus ? `${campusLabel(table.campus)} ` : ''}${table.type} ${what}`;

export function UnivPage({ data }: { data: SchoolData }) {
  const multi = data.campuses.length > 1;
  const { school, guide } = data;
  const has = data.requirements.length > 0;
  const note = (section: DisplayNote['section']) => <Notes notes={data.notes.filter(item => item.section === section)} sources={data.sources}/>;
  const unsure = data.competition.some(table => table.rows.some(row => Object.values(row.cells).some(value => value && value.final !== '최종')));
  return <main id="td-main" className={styles.wide}><Breadcrumb title={school.name} parent={INDEX}/>
    <h1 className={styles.schoolTitle}><SchoolLogo logo={school.logo} name={school.name} size={44}/>{school.name} 편입 전형</h1>
    <p className={styles.intro}>{has
      ? `${school.full} ${crosstab.year}학년도 편입학 모집요강에서 모집단위마다 무엇을 보고 몇 명을 뽑는지 옮겨 적었습니다.`
      : `${school.full}의 편입 모집인원과 지난 경쟁률을 대학이 공개한 표에서 옮겨 적었습니다. ${crosstab.year}학년도 모집요강은 열지 못했습니다.`}</p>
    <Caution checked={data.checked}/>
    <dl className={styles.stateList} aria-label="이 학교 자료의 범위">
      <div><dt>{crosstab.year}학년도 전형 요건</dt><dd>{has ? `확보 · 모집단위·전형 ${data.requirements.length}줄` : '미확보'}</dd></div>
      <div><dt>모집인원 자료</dt><dd>{data.quotaYears.length ? `${data.quotaYears.join(', ')}학년도` : '미확보'}</dd></div>
      <div><dt>경쟁률 자료</dt><dd>{data.competitionYears.length ? `${data.competitionYears.join(', ')}학년도` : '미확보'}</dd></div>
      <div><dt>검수 대기</dt><dd>{data.pending.length ? `${data.pending.length}줄` : '없음'}</dd></div>
      <div><dt>마지막으로 확인한 날</dt><dd>{data.checked}</dd></div>
    </dl>
    <nav className={styles.tags} aria-label="이 페이지의 내용">
      {has && <><a href="#requirements">모집단위별 전형</a><a href="#methods">전형 방식</a><a href="#eligibility">지원 자격</a></>}<a href="#quota">모집인원</a><a href="#competition">지난 경쟁률</a><a href="#sources">출처</a>
    </nav>
    {has && guide ? <>
      <section id="requirements" className={styles.noticeSection}><h2>모집단위별 전형</h2>
        <p className={styles.muted}>근거: <a href={`#src-${guide.source_id}`}>{guide.title}</a> · {guide.checked} 확인</p>
        {note('requirements')}
        <RequirementTable data={data}/>
        <Methods data={data}/>
      </section>
      <section id="eligibility" className={styles.noticeSection}><h2>지원 자격</h2>
        <p className={styles.muted}>요강의 지원 자격을 줄여 옮긴 것입니다. 눌러서 펼칩니다.</p>
        <Eligibility data={data}/>
      </section>
    </> : <section id="requirements" className={styles.noticeSection}><h2>모집단위별 전형</h2>
      <p>{crosstab.year}학년도 모집요강을 열지 못해 필기 과목, 전형 방식, 지원 자격을 싣지 못했습니다. 시험이 없거나 모집하지 않는다는 뜻이 아닙니다. 대학의 모집요강을 직접 확인하세요.</p>
    </section>}
    <section id="quota" className={styles.noticeSection}><h2>모집인원</h2>
      {data.quota.length ? <>
        <p className={styles.muted}>대학이 학년도마다 적은 숫자입니다. –는 그해 표에 그 이름의 모집단위가 없다는 뜻입니다. 이름이 바뀐 모집단위는 이어 붙이지 않고 따로 적었습니다. “공동”, “최대”, “이내”가 붙은 칸은 여러 모집단위가 함께 쓰는 인원이거나 상한이라 더하면 실제 모집인원과 달라집니다.</p>
        {note('quota')}
        {data.quota.map(table => <PivotTable key={`${table.type}-${table.campus}`} caption={tableName(school.name, table, '모집인원')} table={table} multi={multi && !table.campus} render={quotaCell}/>)}
        <Missing years={data.quotaYears} what="모집인원"/>
      </> : <p>이 학교의 모집인원은 대학의 공개 자료를 확인하지 못해 싣지 않았습니다.</p>}
    </section>
    <section id="competition" className={styles.noticeSection}><h2>지난 경쟁률</h2>
      {data.competition.length ? <>
        <p className={styles.muted}>대학이 공개한 숫자입니다. “경쟁률 원문에 없음”은 대학이 지원 인원만 공개한 경우이고, 환승안내소가 계산해 넣지 않습니다. “전형 전체” 줄은 대학이 적은 총계이고 위의 줄과 더하지 않습니다.</p>
        {unsure && <p className={styles.muted}>이 학교의 표 가운데에는 최종 집계인지 적혀 있지 않은 것이 있습니다.</p>}
        {note('competition')}
        {data.competition.map(table => <PivotTable key={`${table.type}-${table.campus}`} caption={tableName(school.name, table, '경쟁률')} table={table} multi={multi && !table.campus} render={ratioCell}/>)}
        <Missing years={data.competitionYears} what="경쟁률"/>
      </> : <p>이 학교의 지난 경쟁률은 대학의 공개 자료를 확인하지 못해 싣지 않았습니다.</p>}
      <PendingRows pending={data.pending}/>
    </section>
    <section id="sources" className={`${styles.noticeSection} ${styles.sources}`}><h2>출처와 확인 날짜</h2>
      <p className={styles.muted}>대학 사이트로 나가는 링크는 이 목록에만 있습니다. 표 아래의 자료 이름을 누르면 여기로 옵니다.</p>
      <ul>{data.sources.map(source => <li key={source.source_id} id={`src-${source.source_id}`}><a href={source.url} target="_blank" rel="noopener noreferrer">{source.title} ↗</a> <small>{source.kind} · {source.checked} 확인</small></li>)}</ul>
    </section>
    <p><a href={href('/univ')}>← 다른 학교 보기</a></p>
    <FreeLessons campaign="univ"/>
  </main>;
}

export function ExamSubjectsPage({ groups, checked }: { groups: SubjectGroup[]; checked: string }) {
  const multiCampus = (name: string, units: { campus: string }[]) => new Set(units.map(u => u.campus)).size > 1 || ['경희대', '중앙대', '성균관대'].includes(name);
  const only = (types: Admission[]) => types.length === 1 ? ` (${types[0].slice(0, 2)})` : '';
  const covered = new Set(groups.flatMap(group => group.schools.map(item => item.school.slug)));
  const without = schools.filter(school => !covered.has(school.slug));
  return <main id="td-main" className={styles.wide}><Breadcrumb title="필기 과목으로 찾기" parent={INDEX}/>
    <h1>필기 과목 조합으로 찾기</h1>
    <p className={styles.intro}>{crosstab.year}학년도 모집요강의 필기 과목을 조합별로 묶었습니다. 요강을 확인한 학교 {covered.size}곳의 모집단위가 들어 있습니다.</p>
    <Caution checked={checked}/>
    <p className={styles.muted}>{without.length > 0 && `${without.map(school => school.name).join(', ')}는 ${crosstab.year}학년도 요강을 열지 못해 어느 조합에도 넣지 않았습니다. `}<a href={href('/univ#pending-schools')}>아직 자료가 없는 학교 {pendingSchools.length}곳</a>도 이 표에 없습니다. 표에 없다고 해서 필기시험이 없다는 뜻이 아닙니다.</p>
    <nav className={styles.tags} aria-label="과목 조합">{groups.map(group => <a key={group.id} href={`#${group.id}`}>{group.label} <small>{group.rows}</small></a>)}</nav>
    {groups.map(group => <section id={group.id} className={styles.noticeSection} key={group.id}>
      <h2>{group.label}</h2>
      <div className={styles.tableWrap}><table className={`${styles.cardTable} ${styles.schoolFirst}`}>
        <caption>{group.label} · 모집단위·전형 {group.rows}줄</caption>
        <thead><tr><th scope="col">학교</th><th scope="col">모집단위</th></tr></thead>
        <tbody>{group.schools.map(({ school, units, all }) => {
          const names = units.map((unit, i) => <span key={i}>{i > 0 && ', '}{unit.unit}{multiCampus(school.name, units) ? `[${unit.campus}]` : ''}{only(unit.types)}</span>);
          return <tr key={school.slug}>
            <th scope="row"><a className={styles.schoolLink} href={href(`/univ/${school.slug}`)}><SchoolLogo logo={school.logo} name={school.name}/>{school.name}</a></th>
            <Cell label="모집단위">{all ? `모든 모집단위 (${units.length}곳)` : units.length > 30 ? <details><summary>모집단위 {units.length}곳</summary>{names}</details> : names}</Cell>
          </tr>;
        })}</tbody>
      </table></div>
    </section>)}
    <section className={styles.noticeSection}><h2>읽는 법</h2>
      <p>묶는 기준은 환승안내소가 정한 것입니다. 요강의 필기 과목 칸에 적힌 과목 이름으로 나눴고, 경제수학·공학수학은 수학에, 영어논술은 논술에 넣었습니다. 정해 둔 과목 이름에 들지 않는 전공 과목·제2외국어는 “전공·그 밖”에 넣었습니다.</p>
      <p>필기를 보지 않는 선발 방식이 함께 있는 모집단위는 필기를 보는 쪽으로 넣었습니다. 면접이나 서류에서 묻는 범위는 필기 과목으로 세지 않았습니다. (일반)과 (학사)는 그 전형에서만 이 조합이라는 뜻입니다.</p>
      <p>과목별 비중과 문항 수는 <a href={href('/univ')}>학교별 전형</a>에 있습니다.</p>
    </section>
    <FreeLessons campaign="exam-subjects"/>
  </main>;
}
