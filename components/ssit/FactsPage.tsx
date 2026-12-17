import { facts } from '@/content/ssit/facts';
import { factsPage } from '@/content/ssit/pages';
import { latest, statuses } from '@/lib/ssit/content';
import { DetailFrame } from './DetailPage';
import { FactTable } from './FactTable';
import s from './ssit.module.css';

const groups: [string, string][] = [
  ['org', '기관과 학위'], ['program', '학사과정'],
  ['admission', '지원과 전형'], ['pending', '확인 중인 항목'],
];

export function FactsPage() {
  const counts = Object.entries(statuses).map(([status, [label]]) =>
    ({ label, value: facts.filter(row => row.status === status).length })
  );
  return <DetailFrame page={factsPage} rows={facts} links={groups}
    summary={[{ label: '전체 항목 수', value: facts.length }, ...counts, { label: '마지막으로 확인한 날', value: latest(facts) }]}>
    {groups.map(([id, title]) => <section key={id} id={id} className={s.section}>
      <h2>{title}</h2>
      <FactTable title={title} rows={facts.filter(row =>
        row.status === 'pending' ? id === 'pending' : id === row.group
      )} />
    </section>)}
  </DetailFrame>;
}
