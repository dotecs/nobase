import Link from 'next/link';
import { facts } from '@/content/ssit/facts';
import { details, factsPage, hub } from '@/content/ssit/pages';
import { fact, hubFacts, latest, pathFor, shortValue, source, statuses, visible } from '@/lib/ssit/content';
import { Caution, factFigure, Figures, FreeLessons, Shell } from './Shell';
import s from './ssit.module.css';

export function Hub() {
  return <Shell page={hub}>
    <div className={s.hero}><div className={s.wrap}>
      <h1>{hub.h1}</h1>
      <p className={s.intro}>{hub.intro}</p>
      <Caution checked={latest(hubFacts())} />
    </div></div>
    <div className={s.wrap}>
      <Figures items={hub.summary.map(factFigure)} />
      <section className={s.block}>
        <h2>{hub.menu}</h2>
        <ul className={s.answers}>{hub.questions.map(item =>
          <li key={item.question}>
            <h3>{item.question}</h3>
            <div>
              <p>{item.answer}</p>
              {item.facts.map(fact).map(row => <div className={s.refs} key={row.id}>
                <span className={s.fact} data-status={row.status}>{statuses[row.status][0]}</span>
                {row.sources.map(source).map(ref => <a key={ref.id} href={ref.url}>{ref.publisher} · {ref.title}</a>)}
              </div>)}
            </div>
          </li>
        )}</ul>
      </section>
      <div className={s.topics}>{details.map(page => <section key={page.slug}>
        <h2>{page.menu}</h2>
        <ul>{page.sections.map(section =>
          <li key={section.id}>{visible(page) ? <>
            <a href={pathFor(page) + '#' + section.id}>{section.question}</a>
            <em>{section.short ? shortValue(section.short) : section.text}</em>
          </> : <><span>{section.question}</span><em>준비 중</em></>}</li>
        )}</ul>
      </section>)}</div>
    </div>
    <div className={s.band}><div className={s.wrap}>
      <section>
        <h2>확인 중인 항목</h2>
        <ul className={s.pending}>{facts.filter(row => row.status === 'pending').map(row =>
          <li key={row.id}>{visible(factsPage)
            ? <Link prefetch={false} href="/ssit/facts#pending">{row.label}</Link>
            : row.label}</li>
        )}</ul>
      </section>
      <section>
        <h2>표시의 뜻</h2>
        <dl className={s.legend}>{Object.entries(statuses).map(([key, [label, meaning]]) =>
          <div key={key}><dt><span className={s.fact} data-status={key}>{label}</span></dt><dd>{meaning}</dd></div>
        )}</dl>
      </section>
    </div></div>
    <div className={s.wrap}><FreeLessons /></div>
  </Shell>;
}
