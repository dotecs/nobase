import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Fact } from '@/content/ssit/facts';
import type { Detail, Page } from '@/content/ssit/pages';
import { detailFacts, fact, latest, source } from '@/lib/ssit/content';
import { Caution, factFigure, Figures, FreeLessons, Shell, type Figure } from './Shell';
import { FactTable } from './FactTable';
import s from './ssit.module.css';

type FrameProps = {
  page: Page;
  rows: Fact[];
  summary: Figure[];
  links: [string, string][];
  children: ReactNode;
};

export function DetailFrame({ page, rows, summary, links, children }: FrameProps) {
  const refs = Array.from(new Set(rows.flatMap(row => row.sources)), source);
  return <Shell page={page}>
    <div className={s.pageHead}><div className={s.wrap}>
      <nav className={s.breadcrumb} aria-label="현재 위치">
        <ol><li><Link prefetch={false} href="/ssit">SSIT HUB</Link></li><li aria-current="page">{page.menu}</li></ol>
      </nav>
      <h1>{page.title}</h1>
      <p className={s.intro}>{page.intro}</p>
      <Caution checked={latest(rows)} />
    </div></div>
    <div className={s.wrap}>
      <Figures items={summary} />
      <div className={s.columns}>
        <nav className={s.toc} aria-label="이 페이지의 내용">
          <ul>{[...links, ['sources', '출처와 확인 날짜']].map(([id, title]) =>
            <li key={id}><a href={'#' + id}>{title}</a></li>
          )}</ul>
        </nav>
        <div className={s.content}>
          {children}
          <section id="sources" className={s.sources}>
            <h2>출처와 확인 날짜</h2>
            <ul>{refs.map(ref => <li key={ref.id} id={'src-' + ref.id}>
              {ref.publisher} · <a href={ref.url}>{ref.title}</a>
              <small className={s.sub}>{ref.date} · {latest(rows.filter(row => row.sources.includes(ref.id)))} 확인</small>
            </li>)}</ul>
          </section>
          <FreeLessons />
          {page.slug === 'program' && <p className={s.freeLessons}>
            <Link prefetch={false} href="/courses/n-campus-math">재학 중 배우는 수학이 궁금하다면 · 뇌지컬 캠퍼스 수학 보기</Link>
          </p>}
        </div>
      </div>
    </div>
  </Shell>;
}

export function DetailPage({ page }: { page: Detail }) {
  return <DetailFrame page={page} rows={detailFacts(page)}
    summary={page.summary.map(factFigure)}
    links={page.sections.map(section => [section.id, section.question])}>
    {page.sections.map(section => <section className={s.section} key={section.id} id={section.id}>
      <h2>{section.question}</h2>
      <p>{section.answer}</p>
      {!!section.facts.length && <FactTable rows={section.facts.map(fact)} title={section.question} />}
      {section.items && <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>}
      {section.link && <>
        <small className={s.sub}>노베이스구조대 안내</small>
        <a href={section.link[1]}>{section.link[0]}</a>
      </>}
    </section>)}
  </DetailFrame>;
}
