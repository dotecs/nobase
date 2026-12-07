import type { Glossary, Guide } from '@/lib/transferdesk/content';
import { contentVisible, href } from '@/lib/transferdesk/settings';
import { Breadcrumb, FreeLessons } from './Shared';
import { Inline } from './ArticleBody';
import styles from './transferdesk.module.css';

const categories = [ ['system', '제도'], ['admissions', '시험·전형'], ['mathematics', '수학 과목'], ['study', '공부 말'] ];
export function GlossaryPage({ glossary, guides }: { glossary: Glossary; guides: Guide[] }) {
  return <main id="td-main" className={styles.wide}><Breadcrumb title="용어 사전"/><h1>{glossary.title}</h1><p className={styles.intro}>{glossary.intro}</p>
    <div className={styles.glossaryLayout}><nav className={styles.categoryNav} aria-label="용어 갈래">{categories.map(([id, name]) => <a key={id} href={`#category-${id}`}>{name}</a>)}</nav>
      <div><nav aria-label="가나다순 용어 목록"><h2>가나다순</h2><div className={styles.alphabet}>{[...glossary.entries].sort((a, b) => a.term.localeCompare(b.term, 'ko')).map(term => <a key={term.id} href={`#${term.id}`}>{term.term}</a>)}</div></nav>
        {categories.map(([id, name]) => <section className={styles.termGroup} id={`category-${id}`} key={id}><h2>{name}</h2>
          {glossary.entries.filter(term => term.category === name).map(term => <section id={term.id} className={styles.term} key={term.id}>
            <h3>{term.term}<span className={styles.aliases}>{term.aliases.join(' · ')}</span>{term.unverified && <span className={styles.pending}>확인 전</span>}</h3>
            <p className={styles.definition}>{term.definition}</p>{term.detail && <p className={styles.detail}>{term.detail}</p>}
            {term.source && <p className={styles.source}>출처: <Inline text={term.source.replace(/\. \*\*법령 확인 전\*\*/, '')}/></p>}
            {(term.related.length > 0 || term.relatedPage) && <div className={styles.tags}>
              {term.related.map(slug => guides.find(g => g.slug === slug)).filter((g): g is Guide => !!g && contentVisible(g.status)).map(guide => <a key={guide.slug} href={href(`/guide/${guide.slug}`)}>관련 질문 · {guide.title}</a>)}
              {term.relatedPage && <a href={href(term.relatedPage)}>입학처 소식 →</a>}
            </div>}
          </section>)}
        </section>)}
      </div>
    </div><FreeLessons campaign="glossary"/>
  </main>;
}
