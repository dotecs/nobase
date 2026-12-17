import type { CSSProperties } from 'react';
import { ADMISSIONS, NO_RATIO, campusLabel, ratioText } from '@/lib/transferdesk/crosstab';
import type { School } from '@/content/transferdesk/crosstab/meta';
import { AREAS, type CrossTable, type CrossUnit } from '@/lib/transferdesk/majors';
import { href, settings } from '@/lib/transferdesk/settings';
import { peopleText } from './Crosstab';
import { Breadcrumb, FreeLessons, SchoolLogo } from './Shared';
import styles from './transferdesk.module.css';

export const yearPath = (year: string, latest: string) => year === latest ? '/table' : `/table/${year}`;

/** 칸에 적는 짧은 표기. "12" → 12, "1명 이내" → ≤1, 그 밖(유형별·단과대 공동 등)은 ＊로 두고 풀이 상자에 원문을 적는다. */
export function quotaShort(quota?: string): string {
  if (!quota) return '–';
  if (/^\d+$/.test(quota)) return quota;
  const within = quota.match(/^(\d+)명 이내$/);
  return within ? `≤${within[1]}` : '＊';
}
function Unit({ unit, multi, school }: { unit: CrossUnit; multi: boolean; school: School }) {
  const where = [multi ? campusLabel(unit.campus) : '', /^(요강|원문)에 없음$/.test(unit.college) ? '' : unit.college].filter(Boolean).join(' · ');
  const label = `${unit.unit}: ${ADMISSIONS.filter(type => unit.quota[type]).map(type => `${type} ${peopleText(unit.quota[type]!)}`).join(', ')}`;
  return <span className={styles.crossUnit} tabIndex={0} role="button" aria-label={label}>
    <span className={styles.crossChip} aria-hidden="true"><b data-type="general">{quotaShort(unit.quota['일반편입'])}</b><b data-type="bachelor">{quotaShort(unit.quota['학사편입'])}</b></span>
    <span className={styles.crossPop} role="tooltip">
      <strong>{unit.unit}</strong>
      <small>{[school.name, where].filter(Boolean).join(' · ')}</small>
      <span className={styles.crossPopRows}>{ADMISSIONS.map(type => {
        const quota = unit.quota[type], row = unit.competition[type];
        if (!quota && !row) return null;
        return <span key={type} data-type={type === '일반편입' ? 'general' : 'bachelor'}>
          <b>{type}</b>
          <span>모집 {quota ? peopleText(quota) : '요강에 없음'}</span>
          {row && <span>{row.ratio !== NO_RATIO ? `경쟁률 ${ratioText(row.ratio)} (지원 ${row.applicants})` : `지원 ${row.applicants} (경쟁률은 원문에 없음)`}</span>}
        </span>;
      })}</span>
      <a href={href(`/univ/${school.slug}`)}>{school.name} 전형 보기 →</a>
    </span>
  </span>;
}

export function MajorTablePage({ table }: { table: CrossTable }) {
  const latest = table.years[0];
  const areas = AREAS.filter(area => table.rows.some(row => row.group.area === area));
  return <main id="td-main" className={`${styles.wide} ${styles.full}`}><Breadcrumb title="교차표"/>
    <h1>{table.year}학년도 대학 × 학과 편입 모집인원</h1>
    <nav className={styles.tags} aria-label="학년도">{table.years.map(year => year === table.year
      ? <a key={year} href={href(yearPath(year, latest))} aria-current="page">{year}학년도</a>
      : <a key={year} href={href(yearPath(year, latest))}>{year}학년도</a>)}</nav>
    <nav className={styles.tags} aria-label="계열">{areas.map(area => <a key={area} href={`#area-${AREAS.indexOf(area)}`}>{area}</a>)}</nav>
    <section className={styles.noticeSection} aria-label="교차표">
      <div className={styles.crossHelp}><span className={styles.crossHelpIcon} tabIndex={0} role="button" aria-label="표 읽는 법">?
        <span className={styles.crossHelpPop} role="tooltip">
          <strong>{table.year}학년도 · 대학 {table.schools.length}곳 · 모집단위 {table.units}곳</strong>
          <span>칸 하나가 모집단위 하나입니다.</span>
          <span><span className={styles.crossChip} aria-hidden="true"><b data-type="general">일반</b><b data-type="bachelor">학사</b></span> 왼쪽은 일반편입, 오른쪽은 학사편입 모집인원(명)입니다.</span>
          <span>≤는 “이내”, ＊는 조건이 붙은 인원입니다.</span>
          <span>칸에 마우스를 올리거나 누르면 모집단위 이름과 경쟁률이 나옵니다.</span>
        </span>
      </span></div>
      <div className={styles.crossWrap}><table className={styles.cross} style={{ '--cols': table.schools.length } as CSSProperties}>
        <thead><tr><th scope="col">학과</th>{table.schools.map(school => <th key={school.slug} scope="col">
          <a href={href(`/univ/${school.slug}`)}><SchoolLogo logo={school.logo} name={school.name} size={32}/>{school.name}</a>
          <small>{table.rows.reduce((sum, row) => sum + (row.cells[school.slug]?.length ?? 0), 0)}곳</small>
        </th>)}</tr></thead>
        <tbody>{table.rows.map((row, index) => {
          const first = table.rows[index - 1]?.group.area !== row.group.area;
          return <tr key={row.group.id} id={first ? `area-${AREAS.indexOf(row.group.area as typeof AREAS[number])}` : undefined} data-area-start={first || undefined}>
            <th scope="row">{row.group.label}<small>{row.group.area}</small></th>
            {table.schools.map(school => <td key={school.slug}>{row.cells[school.slug]
              ? row.cells[school.slug].map((unit, i) => <Unit key={i} unit={unit} multi={table.multiCampus.has(school.slug)} school={school}/>)
              : <span className={styles.srOnly}>해당 모집단위 없음</span>}</td>)}
          </tr>;
        })}</tbody>
      </table></div>
      <p className={styles.muted}>빈칸은 그해 그 대학의 모집요강에 그 줄에 들어갈 모집단위가 없다는 뜻입니다.</p>
      {table.missing.length > 0 && <p className={styles.muted}>{table.missing.map(school => school.name).join(', ')}는 {table.year}학년도 모집요강을 확인하지 못해 이 표에 없습니다.</p>}
      <p className={styles.muted}>{table.competitionSchools.length > 0
        ? `경쟁률은 대학이 원서접수를 마감하고 공개한 숫자이고, ${table.competitionSchools.map(school => school.name).join(', ')}만 실었습니다. 다른 대학은 공개 자료를 확인하지 못했습니다.`
        : `${table.year}학년도 경쟁률은 대학의 공개 자료를 확인하지 못해 싣지 않았습니다.`}</p>
    </section>
    <section className={styles.noticeSection}><h2>읽는 법</h2>
      <p>학과 줄은 환승안내소가 모집단위 이름을 보고 묶은 것입니다. 대학이나 교육부의 분류가 아니고, 같은 줄에 있다고 해서 배우는 내용이나 시험이 같다는 뜻이 아닙니다.</p>
      <p>숫자는 대학이 적은 것만 싣습니다. 한 칸에 모집단위가 여럿이어도 더하지 않고, 경쟁률을 계산해 넣지 않습니다. 대학이 지원 인원만 공개한 곳은 지원 인원을 적었습니다.</p>
      <p>필기 과목, 전형 방식, 지원 자격은 표 머리의 대학 이름을 누르면 나오는 <a href={href('/univ')}>학교별 전형</a>에 있습니다.</p>
      {settings.contact && <a href={`mailto:${settings.contact}`}>틀린 내용 알려 주기</a>}
    </section>
    <FreeLessons campaign="table"/>
  </main>;
}
