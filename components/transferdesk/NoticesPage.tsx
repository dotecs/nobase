import type { Notices } from '@/lib/transferdesk/content';
import { koreaToday } from '@/lib/transferdesk/schedule';
import { settings } from '@/lib/transferdesk/settings';
import { Breadcrumb, FreeLessons } from './Shared';
import { UpcomingBoard } from './Hub';
import styles from './transferdesk.module.css';

export function NoticesPage({ notices, today = koreaToday() }: { notices: Notices; today?: string }) {
  return <main id="td-main" className={styles.wide}><Breadcrumb title="입학처 소식"/><h1>대학 입학처 편입 소식</h1>
    <div className={styles.noticeIntro}><p>대학이 운영하는 페이지가 아닙니다. 일정은 반드시 대학의 원문에서 확인하세요.</p><p className={styles.muted}>마지막으로 확인한 날 {notices.checked}</p></div>
    <section className={styles.noticeSection} aria-label="주요 일정표"><div className={styles.tableWrap}><table className={styles.cardTable}>
      <caption>{notices.year}학년도 주요 일정 · 자연계열</caption><thead><tr>{['대학', '원서접수', '필기시험', '합격자 발표', '상태·출처'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{notices.universities.map(u => <tr key={u.name}>
        <th scope="row">{u.name}</th>
        <td className={u.application.end < today ? styles.past : undefined}><span className={styles.cellLabel} aria-hidden="true">원서접수</span><span>{u.application.text}</span></td>
        <td className={u.exam.date && u.exam.date < today ? styles.past : undefined}><span className={styles.cellLabel} aria-hidden="true">필기시험</span><span>{u.exam.text}</span></td>
        <td className={u.announcement.date && u.announcement.date < today ? styles.past : undefined}><span className={styles.cellLabel} aria-hidden="true">합격자 발표</span><span>{u.announcement.text}</span></td>
        <td><span className={styles.cellLabel} aria-hidden="true">상태·출처</span><span><span className={styles.fact}>{u.state}</span><br/><a href={u.guide}>대학 원문 ↗</a><br/><small>{u.checked} 확인</small></span></td>
      </tr>)}</tbody>
    </table></div></section>
    <UpcomingBoard notices={notices} today={today}/>
    <section className={styles.noticeSection}><h2>대학별 바로가기</h2><div className={styles.universityLinks}>{notices.universities.map(u => <section className={styles.panel} key={u.name}><h3>{u.name}</h3>
      <nav aria-label={`${u.name} 외부 사이트`}><a href={u.admissions}>입학처 ↗</a><a href={u.notice}>편입 공지 ↗</a><a href={u.guide}>{u.guideNote?.includes('기본계획') ? '기본계획' : '모집요강'} ↗</a></nav>
      {u.noticeNote && <p>{u.noticeNote}</p>}{u.guideNote && <p>{u.guideNote}</p>}
    </section>)}</div></section>
    <section className={styles.noticeSection}><h2>읽는 법</h2><p>공지의 제목과 링크, 일정만 싣습니다.</p><p>일정은 바뀔 수 있고, 옮기는 과정에서 늦거나 틀릴 수 있습니다. 원서접수와 시험 날짜는 반드시 대학의 원문에서 확인하세요.</p>{settings.contact && <a href={`mailto:${settings.contact}`}>틀린 내용 알려 주기</a>}</section>
    <FreeLessons campaign="notices"/>
  </main>;
}
