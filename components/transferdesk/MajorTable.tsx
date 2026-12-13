import { crosstab } from '@/content/transferdesk/crosstab/meta';
import { ADMISSIONS } from '@/lib/transferdesk/crosstab';
import { AREAS, type CrossTable, type CrossUnit } from '@/lib/transferdesk/majors';
import { href, settings } from '@/lib/transferdesk/settings';
import { peopleText } from './Crosstab';
import { Breadcrumb, FreeLessons } from './Shared';
import styles from './transferdesk.module.css';

const short = (type: string) => type.slice(0, 2);
export const yearPath = (year: string, latest: string) => year === latest ? '/table' : `/table/${year}`;

function Unit({ unit, multi }: { unit: CrossUnit; multi: boolean }) {
  const quota = ADMISSIONS.filter(type => unit.quota[type]).map(type => `${short(type)} ${peopleText(unit.quota[type]!)}`);
  const ratio = ADMISSIONS.filter(type => unit.competition[type]).map(type => {
    const row = unit.competition[type]!;
    return /^\d/.test(row.ratio) ? `${short(type)} ${row.ratio}` : `${short(type)} 지원 ${row.applicants}`;
  });
  return <div className={styles.crossUnit}>
    <strong>{unit.unit}</strong>{multi && <small> {unit.campus}</small>}
    {quota.length > 0 && <span className={styles.line}>{quota.join(' · ')}</span>}
    {ratio.length > 0 && <span className={`${styles.line} ${styles.muted}`}>경쟁률 {ratio.join(' · ')}</span>}
  </div>;
}

export function MajorTablePage({ table }: { table: CrossTable }) {
  const latest = table.years[0];
  const areas = AREAS.filter(area => table.rows.some(row => row.group.area === area));
  return <main id="td-main" className={styles.wide}><Breadcrumb title="교차표"/>
    <h1>{table.year}학년도 대학 × 학과 편입 모집인원</h1>
    <p className={styles.intro}>가로는 대학, 세로는 학과입니다. 칸에는 그 대학이 그해 모집요강에 적은 모집단위와 모집인원을 그대로 옮겼습니다.</p>
    <div className={styles.noticeIntro}>
      <p>대학이 운영하는 페이지가 아닙니다. 옮기는 과정에서 틀릴 수 있습니다. 지원 전에는 그해 대학의 모집요강을 직접 확인하세요.</p>
      <p className={styles.muted}>기준 {table.year}학년도 모집요강 · 마지막으로 확인한 날 {crosstab.reviewed}</p>
    </div>
    <nav className={styles.tags} aria-label="학년도">{table.years.map(year => year === table.year
      ? <a key={year} href={href(yearPath(year, latest))} aria-current="page">{year}학년도</a>
      : <a key={year} href={href(yearPath(year, latest))}>{year}학년도</a>)}</nav>
    <nav className={styles.tags} aria-label="계열">{areas.map(area => <a key={area} href={`#area-${AREAS.indexOf(area)}`}>{area}</a>)}</nav>
    <section className={styles.noticeSection} aria-label="교차표">
      <div className={styles.scroll}><table className={styles.cross}>
        <caption>{table.year}학년도 · 대학 {table.schools.length}곳 · 모집단위 {table.units}곳 · 일반 = 일반편입, 학사 = 학사편입</caption>
        <thead><tr><th scope="col">학과</th>{table.schools.map(school => <th key={school.slug} scope="col"><a href={href(`/univ/${school.slug}`)}>{school.name}</a></th>)}</tr></thead>
        {areas.map(area => <tbody key={area}>
          <tr className={styles.crossArea}><th id={`area-${AREAS.indexOf(area)}`} colSpan={table.schools.length + 1} scope="colgroup"><span>{area}</span></th></tr>
          {table.rows.filter(row => row.group.area === area).map(row => <tr key={row.group.id}>
            <th scope="row">{row.group.label}</th>
            {table.schools.map(school => <td key={school.slug}>{row.cells[school.slug]
              ? row.cells[school.slug].map((unit, index) => <Unit key={index} unit={unit} multi={table.multiCampus.has(school.slug)}/>)
              : <span className={styles.muted} aria-label="해당 모집단위 없음">–</span>}</td>)}
          </tr>)}
        </tbody>)}
      </table></div>
      <p className={styles.muted}>표가 화면보다 넓으면 옆으로 밀어서 봅니다. –는 그해 그 대학의 모집요강에 그 줄에 들어갈 모집단위가 없다는 뜻입니다.</p>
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
