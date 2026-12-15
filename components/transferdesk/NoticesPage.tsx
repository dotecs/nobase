import type { Notices } from '@/lib/transferdesk/content';
import { koreaToday } from '@/lib/transferdesk/schedule';
import { contentVisible, href, settings } from '@/lib/transferdesk/settings';
import { crosstab, schools } from '@/content/transferdesk/crosstab/meta';
import { Breadcrumb, FreeLessons, SchoolLogo } from './Shared';
import styles from './transferdesk.module.css';

type Kind = 'apply' | 'exam' | 'result';
type University = Notices['universities'][number];
type Event = { date: string; kind: Kind; label: string; university: string; url: string; info: University };
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
const KINDS: [Kind, string][] = [['apply', '원서접수'], ['exam', '필기시험'], ['result', '합격자 발표']];
/** 일정을 날짜별로 모은다. 날짜가 없는 항목은 달력에 넣지 않는다. */
export function calendarEvents(notices: Notices): Event[] {
  return notices.universities.flatMap(u => {
    const { start, end } = u.application;
    const apply = start === end ? [{ date: start, label: '접수' }] : [{ date: start, label: '접수 시작' }, { date: end, label: '접수 마감' }];
    return [...apply.map(item => ({ ...item, kind: 'apply' as Kind })), { date: u.exam.date, kind: 'exam' as Kind, label: '필기' }, { date: u.announcement.date, kind: 'result' as Kind, label: '발표' }]
      .filter((event): event is { date: string; kind: Kind; label: string } => !!event.date)
      .map(event => ({ ...event, university: u.name, url: u.guide, info: u }));
  }).sort((a, b) => a.date.localeCompare(b.date) || a.university.localeCompare(b.university, 'ko'));
}
/** 일정 자료의 이름은 "홍익대(서울)"처럼 캠퍼스가 붙기도 한다. */
const logoOf = (name: string) => schools.find(school => name.startsWith(school.name))?.logo;
/** 대학 사이트로 나가는 링크는 '대학별 바로가기'에만 둔다. 다른 곳에서는 그 칸으로 잇는다. */
const linkId = (name: string) => `links-${schools.find(school => school.name === name)?.slug ?? encodeURIComponent(name)}`;
const pageOf = (name: string) => { const school = schools.find(item => item.name === name); return school && contentVisible(crosstab.status) ? href(`/univ/${school.slug}`) : undefined; };
/** 달력의 항목 하나. 올리거나 누르면 그 대학의 일정을 모은 카드가 뜬다. */
function EventItem({ event, today }: { event: Event; today: string }) {
  const u = event.info, logo = logoOf(u.name);
  const rows: [Kind, string, string, string | null | undefined][] = [['apply', '원서접수', u.application.text, u.application.end], ['exam', '필기시험', u.exam.text, u.exam.date], ['result', '합격자 발표', u.announcement.text, u.announcement.date]];
  return <span className={styles.calItem} data-kind={event.kind} tabIndex={0} role="button" aria-label={`${u.name} ${event.label} 일정 보기`}>
    <span className={styles.calChip} aria-hidden="true">{logo && <SchoolLogo logo={logo} size={16}/>}<span>{u.name}</span><i>{event.label}</i></span>
    <span className={styles.calPop} role="tooltip">
      <strong>{logo && <SchoolLogo logo={logo} size={22}/>}{u.name}</strong>
      <small>{u.state} · {u.checked} 확인 · 자연계열 기준</small>
      <span className={styles.calPopRows}>{rows.map(([kind, label, text, date]) => <span key={kind} data-kind={kind} data-current={kind === event.kind} data-past={!!date && date < today}><b>{label}</b><span>{text}</span></span>)}</span>
      {u.guideNote && <small>{u.guideNote}</small>}
      {u.noticeNote && <small>{u.noticeNote}</small>}
      <span className={styles.calPopLinks}>{pageOf(u.name) && <a href={pageOf(u.name)}>{u.name} 전형 보기</a>}<a href={`#${linkId(u.name)}`}>대학 원문 링크</a></span>
      <small>일정은 바뀔 수 있습니다. 대학 원문에서 확인하세요.</small>
    </span>
  </span>;
}
function Month({ month, events, today }: { month: string; events: Event[]; today: string }) {
  const [year, m] = month.split('-').map(Number);
  const first = new Date(Date.UTC(year, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(year, m, 0)).getUTCDate();
  return <section className={styles.calMonth} aria-labelledby={`cal-${month}`}>
    <h3 id={`cal-${month}`}>{year}년 {m}월</h3>
    <div className={styles.calWeek} aria-hidden="true">{WEEK.map(day => <span key={day}>{day}</span>)}</div>
    <ol className={styles.calGrid}>
      {Array.from({ length: first }, (_, i) => <li key={`b${i}`} className={styles.calBlank} aria-hidden="true"/>)}
      {Array.from({ length: days }, (_, i) => {
        const date = `${month}-${String(i + 1).padStart(2, '0')}`, list = events.filter(event => event.date === date), weekday = (first + i) % 7;
        return <li key={date} data-empty={list.length === 0} data-past={date < today} data-today={date === today} data-weekday={weekday}>
          <time dateTime={date}><b>{i + 1}</b><span className={styles.calDay}>{WEEK[weekday]}</span>{date === today && <em>오늘</em>}</time>
          {list.length > 0 && <ul>{list.map((event, j) => <li key={j}><EventItem event={event} today={today}/></li>)}</ul>}
        </li>;
      })}
    </ol>
  </section>;
}
export function Calendar({ notices, today }: { notices: Notices; today: string }) {
  const events = calendarEvents(notices), months = [...new Set(events.map(event => event.date.slice(0, 7)))].sort();
  return <section className={styles.noticeSection} aria-labelledby="cal-title">
    <h2 id="cal-title">{notices.year}학년도 일정 달력</h2>
    <p className={styles.calLegend}>{KINDS.map(([kind, label]) => <span key={kind} data-kind={kind}><i/>{label}</span>)}<span>자연계열 기준 · 항목에 마우스를 올리거나 누르면 그 대학의 일정이 나옵니다</span></p>
    {months.length > 1 && <nav className={styles.tags} aria-label="달">{months.map(month => <a key={month} href={`#cal-${month}`}>{Number(month.slice(5))}월</a>)}</nav>}
    {months.map(month => <Month key={month} month={month} events={events} today={today}/>)}
  </section>;
}
export function NoticesPage({ notices, today = koreaToday() }: { notices: Notices; today?: string }) {
  return <main id="td-main" className={styles.wide}><Breadcrumb title="입학처 소식"/><h1>대학 입학처 편입 소식</h1>
    <div className={styles.noticeIntro}><p>대학이 운영하는 페이지가 아닙니다. 일정은 반드시 대학의 원문에서 확인하세요.</p><p className={styles.muted}>마지막으로 확인한 날 {notices.checked}</p></div>
    <Calendar notices={notices} today={today}/>
    <section className={styles.noticeSection} aria-labelledby="notice-table"><h2 id="notice-table">대학별 일정표</h2><div className={styles.tableWrap}><table className={styles.cardTable}>
      <caption>{notices.year}학년도 주요 일정 · 자연계열</caption><thead><tr>{['대학', '원서접수', '필기시험', '합격자 발표', '상태·출처'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>{notices.universities.map(u => <tr key={u.name}>
        <th scope="row">{u.name}</th>
        <td className={u.application.end < today ? styles.past : undefined}><span className={styles.cellLabel} aria-hidden="true">원서접수</span><span>{u.application.text}</span></td>
        <td className={u.exam.date && u.exam.date < today ? styles.past : undefined}><span className={styles.cellLabel} aria-hidden="true">필기시험</span><span>{u.exam.text}</span></td>
        <td className={u.announcement.date && u.announcement.date < today ? styles.past : undefined}><span className={styles.cellLabel} aria-hidden="true">합격자 발표</span><span>{u.announcement.text}</span></td>
        <td><span className={styles.cellLabel} aria-hidden="true">상태·출처</span><span><span className={styles.fact}>{u.state}</span><br/><a href={`#${linkId(u.name)}`}>대학 원문 링크</a><br/><small>{u.checked} 확인</small></span></td>
      </tr>)}</tbody>
    </table></div></section>
    <section className={styles.noticeSection}><h2>대학별 바로가기</h2><p className={styles.muted}>대학 사이트로 나가는 링크는 여기에만 있습니다.</p><div className={styles.universityLinks}>{notices.universities.map(u => <section className={styles.panel} key={u.name} id={linkId(u.name)}><h3>{u.name}</h3>
      <nav aria-label={`${u.name} 바로가기`}>{pageOf(u.name) && <a href={pageOf(u.name)}>환승안내소의 {u.name} 전형</a>}<a href={u.notice} target="_blank" rel="noopener noreferrer">편입 공지 ↗</a><a href={u.guide} target="_blank" rel="noopener noreferrer">{u.guideNote?.includes('기본계획') ? '기본계획' : '모집요강'} ↗</a></nav>
      {u.noticeNote && <p>{u.noticeNote}</p>}{u.guideNote && <p>{u.guideNote}</p>}
    </section>)}</div></section>
    <section className={styles.noticeSection}><h2>읽는 법</h2><p>공지의 제목과 링크, 일정만 싣습니다.</p><p>일정은 바뀔 수 있고, 옮기는 과정에서 늦거나 틀릴 수 있습니다. 원서접수와 시험 날짜는 반드시 대학의 원문에서 확인하세요.</p>{settings.contact && <a href={`mailto:${settings.contact}`}>틀린 내용 알려 주기</a>}</section>
    <FreeLessons campaign="notices"/>
  </main>;
}
