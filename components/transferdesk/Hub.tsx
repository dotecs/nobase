import type { Guide, Glossary, Notices } from '@/lib/transferdesk/content';
import { lines } from '@/content/transferdesk/lines';
import { contentVisible, href, isPreview } from '@/lib/transferdesk/settings';
import { upcoming } from '@/lib/transferdesk/schedule';
import { Badge, FreeLessons } from './Shared';
import styles from './transferdesk.module.css';

export function UpcomingBoard({ notices, limit, today }: { notices: Notices; limit?: number; today?: string }) {
  const events = upcoming(notices, today).slice(0, limit);
  return <div className={styles.board}><h2>{limit ? '입학처 소식' : '다가오는 일정'}</h2>
    {events.length ? <ul>{events.map((event, i) => <li key={i}><time dateTime={event.date}>{Number(event.date.slice(5, 7))}월 {Number(event.date.slice(8))}일</time><a href={event.url}>{event.university} · {event.item} ↗</a>{event.state === '예정' && <span>예정</span>}</li>)}</ul> : <p>오늘부터 2주 안에 확인된 일정이 없습니다.</p>}
    {limit && <a href={href('/notices')}>대학별 일정 모두 보기 →</a>}
  </div>;
}
export function RouteMap({ guides, preview = isPreview() }: { guides: Guide[]; preview?: boolean }) {
  return <section id="route-map" className={styles.map} aria-label="질문 노선도">
    {lines.map(line => <section id={`line-${line.id}`} className={styles.route} data-line={line.id} key={line.id}>
      <h2><Badge line={line.id}/>{line.name}</h2><ol>{line.stations.map(station => {
        const guide = guides.find(g => g.slug === station.slug);
        const open = !!guide && contentVisible(guide.status, preview);
        return <li className={styles.station} data-open={open} data-transfer={!!station.transfer} key={station.name}>
          <span className={styles.dot} aria-hidden="true"/>
          {open ? <a className={styles.stationName} href={href(`/guide/${guide.slug}`, preview)} title={station.question}>{station.name}<span className={styles.srOnly}> — {guide.title}</span></a> : <span className={styles.stationName} title={station.question}>{station.name}<span className={styles.pending}>준비 중</span></span>}
          {open && guide.status === 'draft' && <span className={styles.pending}>검토용</span>}
          {station.transfer && <span className={styles.srOnly}> · 2번과 3번 노선 환승역</span>}
        </li>;
      })}</ol>
    </section>)}
    <div className={styles.legend}><span><i className={styles.legendDot}/>열린 역</span><span><i className={styles.legendDot} data-kind="pending"/>준비 중</span><span><i className={styles.legendDot} data-kind="transfer"/>환승역</span></div>
  </section>;
}
export function Hub({ guides, glossary, notices }: { guides: Guide[]; glossary: Glossary; notices: Notices }) {
  const recent = guides.filter(g => contentVisible(g.status)).sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 5);
  const showNotices = contentVisible(notices.status), showGlossary = contentVisible(glossary.status);
  return <main id="td-main" className={styles.hub}>
    <h1>환승안내소</h1><p className={styles.intro}>편입을 준비하며 묻게 되는 질문에 하나씩 답합니다.<br/>확인한 사실, 수험생들이 겪은 일, 강사의 의견을 나눠 적습니다.</p>
    <RouteMap guides={guides}/>
    <div className={styles.desks}>
      {showNotices ? <UpcomingBoard notices={notices} limit={3}/> : <section className={styles.panel}><h2>입학처 소식</h2><p className={styles.muted}>준비 중</p></section>}
      <section className={styles.panel}><h2>용어 사전</h2><p>처음 듣는 말이 있다면</p>{showGlossary ? <div className={styles.tags}>{['previous-university', 'bachelor-transfer', 'credit-bank', 'repeat-reading', 'engineering-math'].map(id => <a key={id} href={href(`/glossary#${id}`)}>{glossary.entries.find(term => term.id === id)?.term}</a>)}</div> : <p className={styles.muted}>준비 중</p>}</section>
    </div>
    <section aria-labelledby="reading-guide"><h2 id="reading-guide">읽는 법</h2><div className={styles.readingTypes}>
      <div><span className={styles.fact}>확인한 사실</span><p>원문을 확인한 내용과 출처를 적습니다.</p></div>
      <div><span className={styles.experience}>수험생들이 자주 말하는 것</span><p>수험생들이 겪은 일을 풀어 씁니다.</p></div>
      <div><span className={styles.opinionLabel}>강사 의견</span><p>강사가 가르치며 본 것과 의견을 나눠 적습니다.</p></div>
    </div><a href={href('/about')}>운영 원칙 읽기 →</a></section>
    {recent.length > 0 && <section className={styles.recent}><h2>새로 고친 글</h2><ul>{recent.map(guide => <li key={guide.slug}><a href={href(`/guide/${guide.slug}`)}>{guide.title}</a><time dateTime={guide.updated}>{guide.updated}</time></li>)}</ul></section>}
    <FreeLessons campaign="hub"/>
  </main>;
}
