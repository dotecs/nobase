import React from 'react';
import { type Block, parseArticle, safeLink } from '@/lib/transferdesk/markdown';
import { href, settings } from '@/lib/transferdesk/settings';
import styles from './transferdesk.module.css';

export function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^\s)]+\)|`[^`]+`)/g);
  return <>{parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^\s)]+)\)$/);
    if (link && safeLink(link[2])) return <a key={i} href={link[2].startsWith('/') ? href(link[2]) : link[2]} {...(link[2].startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{link[1]}{link[2].startsWith('http') && <span aria-label=" 외부 사이트"> ↗</span>}</a>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    return part;
  })}</>;
}
export function Blocks({ blocks }: { blocks: Block[] }) {
  return <>{blocks.map((block, i) => {
    if (block.type === 'paragraph') {
      if (block.text.startsWith('알려 주실 곳:')) return settings.contact ? <p key={i}>알려 주실 곳: <a href={`mailto:${settings.contact}`}>{settings.contact}</a></p> : null;
      return <p key={i}><Inline text={block.text}/></p>;
    }
    if (block.type === 'heading') return <h3 key={i}><Inline text={block.text}/></h3>;
    if (block.type === 'list') {
      const List = block.ordered ? 'ol' : 'ul';
      return <List key={i}>{block.items.map((item, j) => <li key={j}><Inline text={item}/></li>)}</List>;
    }
    return <div className={styles.tableWrap} key={i}><table className={styles.cardTable}>
      <caption>{block.caption}</caption>
      <thead><tr>{block.headers.map((header, j) => <th key={j} scope="col"><Inline text={header}/></th>)}</tr></thead>
      <tbody>{block.rows.map((row, j) => <tr key={j}>{row.map((cell, k) => k === 0
        ? <th key={k} scope="row"><Inline text={cell}/></th>
        : <td key={k}><span className={styles.cellLabel} aria-hidden="true">{block.headers[k]}</span><span><Inline text={cell}/></span></td>)}</tr>)}</tbody>
    </table></div>;
  })}</>;
}
export function ArticleBody({ body }: { body: string }) {
  const article = parseArticle(body);
  return <div className={styles.prose}>
    {article.intro.length > 0 && <div className={styles.articleIntro}><Blocks blocks={article.intro}/></div>}
    {article.sections.map((section, i) => {
      const groups: Block[][] = [];
      if (section.title === '의견이 갈리는 곳') for (const block of section.blocks) {
        if (block.type === 'heading' || !groups.length) groups.push([]);
        groups[groups.length - 1].push(block);
      }
      return <section key={i} data-kind={section.kind} className={section.kind === 'opinion' ? styles.opinion : undefined}>
        <h2>{section.title}</h2>
        {groups.length > 0 ? <div className={styles.debate}>{groups.map((blocks, j) => <div key={j}><Blocks blocks={blocks}/></div>)}</div> : <Blocks blocks={section.blocks}/>}
      </section>;
    })}
  </div>;
}
