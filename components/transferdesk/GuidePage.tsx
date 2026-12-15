import type { Guide } from '@/lib/transferdesk/content';
import { contentVisible, href, settings } from '@/lib/transferdesk/settings';
import { lineById } from '@/content/transferdesk/lines';
import { ArticleBody } from './ArticleBody';
import { Breadcrumb, FreeLessons, ReadingPage } from './Shared';
import styles from './transferdesk.module.css';

export function GuidePage({ guide, guides }: { guide: Guide; guides: Guide[] }) {
  const peers = guides.filter(g => g.line === guide.line).sort((a, b) => a.order - b.order);
  const index = peers.findIndex(g => g.slug === guide.slug);
  const related = [...new Set([peers[index - 1]?.slug, peers[index + 1]?.slug, ...guide.related].filter(Boolean))]
    .map(slug => guides.find(g => g.slug === slug)!).filter(g => g && contentVisible(g.status)).slice(0, 4);
  return <ReadingPage><article data-line={guide.line}>
    <Breadcrumb title={guide.title} line={guide.line}/><h1>{guide.title}</h1>
    <p className={styles.meta}>고친 날짜 <time dateTime={guide.updated}>{guide.updated}</time>{guide.verified && <><br/>{guide.verified.basis} 기준 · {guide.verified.date} 확인</>}</p>
    <section className={styles.answer} aria-label="짧은 답"><h2>짧은 답</h2><p>{guide.answer}</p></section>
    <ArticleBody body={guide.body}/>
    {related.length > 0 && <section className={styles.related}><h2>관련 질문</h2><p className={styles.currentStation}>이 질문 · {guide.title}</p><ul>{related.map(g => <li key={g.slug} data-line={g.line}>
      <small>{g.slug === peers[index - 1]?.slug ? '이전 역' : g.slug === peers[index + 1]?.slug ? '다음 역' : g.line !== guide.line ? `갈아타는 곳 · ${lineById(g.line).number} ${lineById(g.line).name}` : '같은 노선'}</small>
      <a href={href(`/guide/${g.slug}`)}>{g.title}</a></li>)}</ul></section>}
    <section className={styles.sources}><h2>출처와 확인 날짜</h2><ul>{guide.sources.map((source, i) => <li key={i}>
      {source.url ? <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label} ↗</a> : source.label}{source.note && <> · {source.note}</>}{source.checked && <> · {source.checked} 확인</>}
    </li>)}</ul><div className={styles.author}><p>처음 쓴 날짜 {guide.published} · 고친 날짜 {guide.updated}</p>{settings.contact && <a href={`mailto:${settings.contact}`}>고쳐 달라고 알리기</a>}</div></section>
    <FreeLessons campaign={guide.slug}/>
  </article></ReadingPage>;
}
