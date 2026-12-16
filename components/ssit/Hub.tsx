import Link from 'next/link';
import { facts } from '@/content/ssit/facts';
import { details, factsPage, hub } from '@/content/ssit/pages';
import { fact, hubFacts, latest, pathFor, shortValue, source, statuses, visible } from '@/lib/ssit/content';
import { Caution, FreeLessons, Shell } from './Shell';
import s from './ssit.module.css';

function Heading({ number, name, count }: { number: number; name: string; count: number }) {
  return <h2 className={s.boxHead}>
    <span><span data-line={number} className={s.badge}>{number}</span>{name}</span>
    <small>{count}개 질문</small>
  </h2>;
}

export function Hub() {
  return <Shell page={hub}>
    <div className={s.hubMain}>
      <div className={s.hubIntro}>
        <h1>{hub.h1}</h1><p>{hub.intro}</p>
        <Caution checked={latest(hubFacts())} />
      </div>
      <section className={s.box}>
        <Heading number={1} name={hub.menu} count={hub.questions.length} />
        <ul className={s.answers}>{hub.questions.map(item =>
          <li key={item.question}>
            <h3>{item.question}</h3><p>{item.answer}</p>
            {item.facts.map(fact).map(row => <div className={s.refs} key={row.id}>
              <span className={s.fact} data-status={row.status}>{statuses[row.status][0]}</span>
              {row.sources.map(source).map(ref => <a key={ref.id} href={ref.url}>{ref.publisher} · {ref.title}</a>)}
            </div>)}
          </li>
        )}</ul>
      </section>
      {details.map((page, index) => <section className={s.box} key={page.slug}>
        <Heading number={index + 2} name={page.menu} count={page.sections.length} />
        <ul className={s.rows}>{page.sections.map(section =>
          <li key={section.id}>{visible(page) ? <>
            <a href={pathFor(page) + '#' + section.id}>{section.question}</a>
            <em>{section.short ? shortValue(section.short) : section.text}</em>
          </> : <><span>{section.question}</span><em>준비 중</em></>}</li>
        )}</ul>
      </section>)}
    </div>
    <div className={s.hubSide}>
      <section className={s.box}>
        <h2 className={s.boxHead}>한눈에 보기</h2>
        <dl className={s.glance}>{hub.summary.map(id =>
          <div key={id}><dt>{fact(id).label}</dt><dd>{shortValue(id)}</dd></div>
        )}</dl>
      </section>
      <section className={s.box}>
        <h2 className={s.boxHead}>확인 중인 항목</h2>
        <ul className={s.rows}>{facts.filter(row => row.status === 'pending').map(row =>
          <li key={row.id}>{visible(factsPage)
            ? <Link prefetch={false} href="/ssit/facts#pending">{row.label}</Link>
            : <><span>{row.label}</span><em>준비 중</em></>}</li>
        )}</ul>
      </section>
      <section className={s.box}>
        <h2 className={s.boxHead}>표시의 뜻</h2>
        <ul className={s.labelList}>{Object.entries(statuses).map(([key, [label, meaning]]) =>
          <li key={key}><span className={s.fact} data-status={key}>{label}</span>{meaning}</li>
        )}</ul>
      </section>
      <FreeLessons />
    </div>
  </Shell>;
}
