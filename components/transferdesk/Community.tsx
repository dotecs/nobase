import type { ReactNode } from 'react';
import { community, reasonName, tagName, tags } from '@/content/transferdesk/community';
import { contact } from '@/content/contact';
import { contentVisible, href } from '@/lib/transferdesk/settings';
import { crosstab } from '@/content/transferdesk/crosstab/meta';
import { fullDate, shortDate, type Comment, type ListItem, type Me, type MyItem, type Post, type QueueItem } from '@/lib/transferdesk/community';
import { Breadcrumb } from './Shared';
import site from './transferdesk.module.css';
import styles from './community.module.css';

const board = { title: '게시판', path: '/community' };
export function CommunityShell({ title, crumb, parent = board, children }: { title: string; crumb?: string; parent?: typeof board | null; children: ReactNode }) {
  return <main id="td-main" className={site.wide}><Breadcrumb title={crumb ?? title} parent={parent ?? undefined}/><h1>{title}</h1>{children}</main>;
}
const Tag = ({ id }: { id: string }) => <span className={styles.tag}>{tagName(id)}</span>;
function Writer({ nickname, operator }: { nickname: string | null; operator: boolean }) {
  return <span className={styles.writer}>{nickname ?? '떠난 이용자'}{operator && <b>운영자</b>}</span>;
}
const listHref = (tag?: string, page = 1) => {
  const query = new URLSearchParams({ ...(tag && { tag }), ...(page > 1 && { page: String(page) }) }).toString();
  return href('/community') + (query && `?${query}`);
};

export function CommunityList({ posts, tag, page, me, signedIn }: { posts: ListItem[] | null; tag?: string; page: number; me: Me | null; signedIn: boolean }) {
  const pages = Math.ceil((posts?.[0]?.total ?? 0) / community.pageSize);
  return <CommunityShell title={tag ? tagName(tag) : '게시판'} parent={tag ? board : null}>
    <p className={site.intro}>처지가 비슷한 사람끼리 묻고 답하는 곳입니다. 이용자가 쓴 글이며 환승안내소가 확인한 내용이 아닙니다.</p>
    <div className={styles.bar}>
      <nav className={site.tags} aria-label="말머리"><a href={listHref()} aria-current={tag ? undefined : 'page'}>전체</a>{tags.map(item => <a key={item.id} href={listHref(item.id)} aria-current={tag === item.id ? 'page' : undefined}>{item.name}</a>)}</nav>
      <a className={styles.write} href={href('/community/write') + (tag ? `?tag=${tag}` : '')}>글쓰기</a>
    </div>
    {posts === null ? <p className={styles.empty}>글을 불러오지 못했습니다. 잠시 뒤에 다시 열어 주세요.</p>
      : posts.length === 0 ? <p className={styles.empty}>{page > 1 ? '이 쪽에는 글이 없습니다.' : '아직 글이 없습니다.'}</p>
      : <ul className={styles.list}>{posts.map(post => <li key={post.id}>
        {!tag && <Tag id={post.tag}/>}
        <a href={href(`/community/${post.id}`)}>{post.title}{post.comments > 0 && <em aria-label={`댓글 ${post.comments}개`}>[{post.comments}]</em>}</a>
        <Writer nickname={post.nickname} operator={post.is_operator}/><time dateTime={post.created_at}>{shortDate(post.created_at)}</time>
      </li>)}</ul>}
    {pages > 1 && <nav className={styles.pages} aria-label="쪽">{page > 1 && <a href={listHref(tag, page - 1)}>← 앞</a>}<span>{page} / {pages}</span>{page < pages && <a href={listHref(tag, page + 1)}>뒤 →</a>}</nav>}
    <p className={styles.links}>{signedIn ? <a href={href('/me')}>{me ? `${me.nickname} · 내 활동` : '별명 정하기'}</a> : <a href={href('/login')}>로그인</a>}<a href={href('/community/rules')}>이용 규칙</a>{me?.is_operator && <a href={href('/community/admin')}>신고 확인</a>}</p>
  </CommunityShell>;
}

const concealed = (status: string, reason: string | null, what: string) =>
  `${status === 'blocked' ? `권리 침해 삭제 요청이 들어와 임시로 보이지 않게 한 ${what}입니다.` : `운영자가 숨긴 ${what}입니다.`}${reason ? ` 까닭: ${reason}` : ''}`;

export function CommunityPost({ post, comments, me, signedIn, reported, tools, commentTools, commentForm }: {
  post: Post; comments: Comment[]; me: Me | null; signedIn: boolean; reported: boolean; tools: ReactNode; commentTools: (comment: Comment) => ReactNode; commentForm: ReactNode;
}) {
  const open = post.status === 'visible', here = encodeURIComponent(`/community/${post.id}`);
  return <CommunityShell title={open ? post.title! : '볼 수 없는 글'} crumb={tagName(post.tag)}>
    {reported && <p className={styles.notice} role="status">신고를 받았습니다. 운영자가 확인합니다.</p>}
    <p className={styles.meta}><Tag id={post.tag}/><Writer nickname={post.nickname} operator={post.is_operator}/><time dateTime={post.created_at}>{fullDate(post.created_at)}</time>{post.edited_at && <span>고침 {fullDate(post.edited_at)}</span>}</p>
    {!open ? <p className={styles.concealed}>{concealed(post.status, post.status_reason, '글')}</p> : <>
      {!post.is_operator && <p className={styles.caution}>이용자가 쓴 글입니다. 환승안내소가 확인한 내용이 아닙니다.{contentVisible(crosstab.status) && <> 전형 내용은 <a href={href('/univ')}>학교별 전형</a>에서 확인하세요.</>}</p>}
      <div className={styles.body}>{post.body}</div>
      <div className={styles.tools}>{tools}</div>
      <section className={styles.comments} aria-labelledby="comments"><h2 id="comments">댓글{comments.length > 0 && ` ${comments.length}`}</h2>
        {comments.length > 0 && <ul>{comments.map(comment => <li key={comment.id} id={`comment-${comment.id}`}>
          <p className={styles.meta}><Writer nickname={comment.nickname} operator={comment.is_operator}/><time dateTime={comment.created_at}>{fullDate(comment.created_at)}</time></p>
          {comment.status === 'visible' ? <><div className={styles.body}>{comment.body}</div><div className={styles.tools}>{commentTools(comment)}</div></> : <p className={styles.concealed}>{concealed(comment.status, comment.status_reason, '댓글')}</p>}
        </li>)}</ul>}
        {!me ? <p className={styles.empty}><a href={`${href(signedIn ? '/me' : '/login')}?next=${here}`}>{signedIn ? '별명을 정하고' : '로그인하고'} 댓글 쓰기</a></p>
          : me.restricted_until ? <p className={styles.empty}>지금은 글쓰기가 제한된 계정입니다. <a href={href('/me')}>내 활동에서 보기</a></p> : commentForm}
      </section>
    </>}
    <p className={styles.links}><a href={href('/community')}>← 목록</a></p>
  </CommunityShell>;
}

const statusName: Record<string, string> = { hidden: '숨겨짐', blocked: '임시조치', deleted: '글쓴이가 지움', visible: '보임' };
export function MyActivity({ me, items, rename, leave, signOut }: { me: Me; items: MyItem[]; rename: ReactNode; leave: ReactNode; signOut: ReactNode }) {
  const waiting = me.nickname_free_at && new Date(me.nickname_free_at) > new Date();
  return <CommunityShell title="내 활동">
    <p className={styles.meta}><Writer nickname={me.nickname} operator={me.is_operator}/></p>
    {me.restricted_until && <p className={styles.notice} role="status">글쓰기가 제한돼 있습니다. 끝나는 날: {fullDate(me.restricted_until)} · 까닭: {me.restricted_reason}</p>}
    <section className={styles.section}><h2>내 글과 댓글</h2>
      {items.length === 0 ? <p className={styles.empty}>아직 쓴 글이 없습니다.</p> : <ul className={styles.list}>{items.map(item => <li key={item.kind + item.id}>
        <span className={styles.tag}>{item.kind === 'post' ? '글' : '댓글'}</span>
        <a href={href(`/community/${item.post_id}`) + (item.kind === 'comment' ? `#comment-${item.id}` : '')}>{item.text}</a>
        <time dateTime={item.created_at}>{shortDate(item.created_at)}</time>
        {item.status !== 'visible' && <p>{statusName[item.status]}{item.status_reason && ` · ${item.status_reason}`}{item.status === 'blocked' && item.blocked_until && ` · ${fullDate(item.blocked_until)}까지`}. 다시 보아 달라고 하려면 <a href={contact.href} target="_blank" rel="noopener noreferrer">문의</a>로 글 주소를 알려 주세요.</p>}
      </li>)}</ul>}
    </section>
    <section className={styles.section}><h2>별명</h2>{waiting ? <p>별명은 {fullDate(me.nickname_free_at!)}부터 다시 바꿀 수 있습니다.</p> : rename}</section>
    <section className={styles.section}><h2>나가기</h2>{signOut}
      <details className={styles.leave}><summary>게시판 그만두기</summary><p>노베이스구조대 계정과 수강 기록은 그대로 남습니다. 다시 시작하면 하루 동안은 글을 쓸 수 없습니다.</p>{leave}</details></section>
  </CommunityShell>;
}

export function ReportQueue({ items, operate }: { items: QueueItem[]; operate: (item: QueueItem) => ReactNode }) {
  const open = items.filter(item => item.reports.length > 0), closed = items.filter(item => item.reports.length === 0);
  const row = (item: QueueItem) => <li key={item.kind + item.id} className={styles.queueItem}>
    <p className={styles.meta}><span className={styles.tag}>{item.kind === 'post' ? '글' : '댓글'}</span><b>{statusName[item.status]}</b><span>{item.nickname ?? '떠난 이용자'}</span><time dateTime={item.created_at}>{fullDate(item.created_at)}</time>
      {item.restricted_until && <span>글쓴이 제한 중({fullDate(item.restricted_until)})</span>}{item.status === 'blocked' && item.blocked_until && <span>임시조치 {fullDate(item.blocked_until)}까지</span>}</p>
    {item.title && <h3>{item.title}</h3>}<div className={styles.body}>{item.body}</div>
    {item.status_reason && <p className={styles.caution}>이용자에게 보이는 까닭: {item.status_reason}</p>}
    {item.reports.length > 0 && <ul className={styles.reports}>{item.reports.map((report, index) => <li key={index}><b>{reasonName(report.reason)}</b>{report.detail && ` · ${report.detail}`} <small>{fullDate(report.at)}</small></li>)}</ul>}
    <p><a href={href(`/community/${item.post_id}`)}>글 열기</a></p>
    <details className={styles.inline}><summary>처리</summary>{operate(item)}</details>
  </li>;
  return <CommunityShell title="신고 확인">
    <section className={styles.section}><h2>기다리는 신고 {open.length}</h2>{open.length ? <ul className={styles.queue}>{open.map(row)}</ul> : <p className={styles.empty}>확인할 신고가 없습니다.</p>}</section>
    {closed.length > 0 && <section className={styles.section}><h2>숨긴 글과 댓글 {closed.length}</h2><ul className={styles.queue}>{closed.map(row)}</ul></section>}
  </CommunityShell>;
}

export function RulesPage() {
  const contactLink = <a href={contact.href} target="_blank" rel="noopener noreferrer">문의</a>;
  return <CommunityShell title="이용 규칙">
    <p className={site.intro}>{community.rulesVersion}부터 적용합니다.</p>
    <section className={styles.section}><h2>지켜 주세요</h2><ol className={styles.rules}>
      <li>이름, 연락처, 학번, 부대나 회사 이름처럼 누군지 알 수 있는 것은 적지 않습니다. 남의 것도 마찬가지입니다.</li>
      <li>학원, 강의, 교재, 과외를 알리거나 파는 글은 숨깁니다. 노베이스구조대의 강의도 같습니다.</li>
      <li>시험 문제와 유료 교재, 강의 자료를 옮겨 올리지 않습니다.</li>
      <li>모집인원, 날짜, 지원 자격을 적을 때는 어디서 보았는지 같이 적어 주세요.</li>
      <li>사람을 깎아내리는 글은 숨깁니다.</li>
    </ol></section>
    <section className={styles.section}><h2>신고하면</h2><p>글과 댓글의 &ldquo;신고&rdquo;를 누르고 까닭을 고릅니다. 서로 다른 세 사람이 신고하거나 개인정보가 신고되면 먼저 숨긴 뒤 운영자가 확인합니다. 어기는 일이 되풀이되면 글쓰기를 제한합니다.</p></section>
    <section className={styles.section} id="takedown"><h2>내 권리를 침해한 글의 삭제 요청</h2>
      <p>사생활 침해나 명예훼손처럼 권리를 침해받았다면 로그인하지 않아도 요청할 수 있습니다. {contactLink}로 글 주소, 침해받은 내용, 결과를 받을 연락처를 알려 주세요.</p>
      <ul className={styles.rules}>
        <li>요청을 확인하면 지체 없이 지우거나 임시로 보이지 않게 하고, 요청한 분과 글쓴이에게 알립니다. 글쓴이는 내 활동에서 볼 수 있습니다.</li>
        <li>침해인지 판단하기 어렵거나 다툼이 예상되면 30일 안에서 임시로 보이지 않게 합니다.</li>
        <li>조치한 글이 있던 자리에는 조치했다는 안내와 까닭을 남깁니다.</li>
        <li>글쓴이는 {contactLink}로 다시 보아 달라고 요청할 수 있습니다.</li>
      </ul></section>
    <section className={styles.section}><h2>글과 계정</h2><ul className={styles.rules}>
      <li>글의 저작권은 쓴 사람에게 있습니다. 환승안내소는 게시판에 보여 주는 데 씁니다.</li>
      <li>노베이스구조대와 같은 계정을 쓰지만, 게시판에는 별명만 보입니다. 수강 여부는 드러나지 않습니다.</li>
      <li>언제든 내 활동에서 게시판을 그만둘 수 있습니다. 쓴 글을 모두 지울지 남길지 고를 수 있습니다.</li>
      <li>지운 글의 내용은 바로 비웁니다. 신고가 들어온 글은 확인이 끝난 뒤에 비웁니다.</li>
    </ul></section>
  </CommunityShell>;
}
