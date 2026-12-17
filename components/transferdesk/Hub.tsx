import type { Guide, Glossary, Notices } from '@/lib/transferdesk/content';
import { lines } from '@/content/transferdesk/lines';
import { contentVisible, href, isPreview } from '@/lib/transferdesk/settings';
import { upcoming } from '@/lib/transferdesk/schedule';
import { crosstab, majorTable, schools } from '@/content/transferdesk/crosstab/meta';
import { shortDate, type ListItem } from '@/lib/transferdesk/community-date';
import { Badge, FreeLessons, SchoolLogo } from './Shared';
import styles from './transferdesk.module.css';

export function UpcomingBoard({ notices, limit, today }: { notices: Notices; limit?: number; today?: string }) {
  const events = upcoming(notices, today).slice(0, limit);
  return <div className={styles.board}><h2>{limit ? '입학처 소식' : '다가오는 일정'}</h2>
    {events.length ? <ul>{events.map((event, i) => <li key={i}><time dateTime={event.date}>{Number(event.date.slice(5, 7))}월 {Number(event.date.slice(8))}일</time><a href={href('/notices')}>{event.university} · {event.item}</a>{event.state === '예정' && <span>예정</span>}</li>)}</ul> : <p>오늘부터 2주 안에 확인된 일정이 없습니다.</p>}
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
/** 노선마다 게시판 상자 하나. 줄 하나가 질문 하나다. */
export function Boards({ guides, preview = isPreview() }: { guides: Guide[]; preview?: boolean }) {
  return <section id="route-map" className={styles.boards} aria-label="질문 게시판">
    {lines.map(line => <section id={`line-${line.id}`} className={styles.box} data-line={line.id} key={line.id}>
      <h2 className={styles.boxHead}><span><Badge line={line.id}/>{line.name}</span><small>{line.stations.length}개 질문</small></h2>
      <ul className={styles.rows}>{line.stations.map(station => {
        const guide = guides.find(g => g.slug === station.slug);
        const open = !!guide && contentVisible(guide.status, preview);
        return <li data-open={open} key={station.name}>
          {open ? <a href={href(`/guide/${guide.slug}`, preview)}>{station.question}</a> : <span>{station.question}</span>}
          {open && guide.status === 'draft' && <em>검토용</em>}
          {open ? <time dateTime={guide.updated}>{guide.updated.slice(5).replace('-', '.')}</time> : <em>준비 중</em>}
        </li>;
      })}</ul>
    </section>)}
  </section>;
}
export function Hub({ guides, glossary, notices, posts = [] }: { guides: Guide[]; glossary: Glossary; notices: Notices; posts?: ListItem[] }) {
  const recent = guides.filter(g => contentVisible(g.status)).sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 5);
  const showNotices = contentVisible(notices.status), showGlossary = contentVisible(glossary.status), showSchools = contentVisible(crosstab.status);
  const events = showNotices ? upcoming(notices).slice(0, 5) : [];
  return <main id="td-main" className={styles.hub}>
    <div className={styles.hubMain}>
      <div className={styles.hubIntro}><h1>편입을 준비하며 묻게 되는 질문에 하나씩 답합니다</h1><p>확인한 사실, 수험생들이 겪은 일, 강사의 의견을 나눠 적습니다.</p></div>
      <Boards guides={guides}/>
    </div>
    <div className={styles.hubSide}>
      {posts.length > 0 && <section className={styles.box}><h2 className={styles.boxHead}><span>게시판</span><a href={href('/community')}>더 보기</a></h2>
        <ul className={styles.rows}>{posts.map(post => <li key={post.id}><a href={href(`/community/${post.id}`)}>{post.title}{post.comments > 0 && ` [${post.comments}]`}</a><time dateTime={post.created_at}>{shortDate(post.created_at)}</time></li>)}</ul></section>}
      <section className={styles.box}><h2 className={styles.boxHead}><span>입학처 소식</span>{showNotices && <a href={href('/notices')}>더 보기</a>}</h2>
        {!showNotices ? <p className={styles.boxEmpty}>준비 중</p> : events.length ? <ul className={styles.rows}>{events.map((event, i) => <li key={i}><a href={href('/notices')}>{event.university} · {event.item}</a><time dateTime={event.date}>{event.date.slice(5).replace('-', '.')}</time></li>)}</ul> : <p className={styles.boxEmpty}>오늘부터 2주 안에 확인된 일정이 없습니다.</p>}
      </section>
      {showSchools && <section className={styles.box}><h2 className={styles.boxHead}><span>학교별 전형</span><a href={href('/univ')}>더 보기</a></h2>
        <ul className={styles.schoolGrid}>{schools.map(school => <li key={school.slug}><a href={href(`/univ/${school.slug}`)}><SchoolLogo logo={school.logo} name={school.name} size={28}/>{school.name}</a></li>)}</ul>
        <p className={styles.boxLinks}>{contentVisible(majorTable.status) && <a href={href('/table')}>대학 × 학과 교차표</a>}<a href={href('/exam-subjects')}>필기 과목으로 찾기</a></p>
      </section>}
      {recent.length > 0 && <section className={styles.box}><h2 className={styles.boxHead}><span>새로 고친 글</span></h2>
        <ul className={styles.rows}>{recent.map(guide => <li key={guide.slug}><a href={href(`/guide/${guide.slug}`)}>{guide.title}</a><time dateTime={guide.updated}>{guide.updated.slice(5).replace('-', '.')}</time></li>)}</ul></section>}
      <section className={styles.box}><h2 className={styles.boxHead}><span>용어 사전</span>{showGlossary && <a href={href('/glossary')}>더 보기</a>}</h2>
        {showGlossary ? <div className={styles.boxTags}>{['previous-university', 'bachelor-transfer', 'credit-bank', 'repeat-reading', 'engineering-math'].map(id => <a key={id} href={href(`/glossary#${id}`)}>{glossary.entries.find(term => term.id === id)?.term}</a>)}</div> : <p className={styles.boxEmpty}>준비 중</p>}
      </section>
      <section className={styles.box}><h2 className={styles.boxHead}><span>글에 붙는 표시</span></h2><ul className={styles.labelList}>
        <li><span className={styles.fact}>확인한 사실</span>원문과 출처를 확인한 내용</li>
        <li><span className={styles.experience}>수험생들이 자주 말하는 것</span>겪은 일을 풀어 쓴 내용</li>
        <li><span className={styles.opinionLabel}>강사 의견</span>가르치며 본 것과 의견</li>
      </ul></section>
      <FreeLessons campaign="hub"/>
    </div>
  </main>;
}
