import type { ReactNode } from 'react';
import type { Fact } from '@/content/ssit/facts';
import { source, statuses } from '@/lib/ssit/content';
import s from './ssit.module.css';

function Cell({ label, children }: { label: string; children: ReactNode }) {
  return <td><span aria-hidden="true" className={s.cellLabel}>{label}</span><div>{children}</div></td>;
}

export function FactTable({ rows, title }: { rows: Fact[]; title: string }) {
  return <table className={s.cardTable} aria-label={title}>
    <thead><tr>{['항목', '내용', '기준', '표시', '출처'].map(label =>
      <th scope="col" key={label}>{label}</th>
    )}</tr></thead>
    <tbody>{rows.map(row => <tr key={row.id} data-fact={row.id}>
      <th scope="row">{row.label}</th>
      <Cell label="내용">{row.value ?? '확인 중'}{row.note && <small className={s.sub}>{row.note}</small>}</Cell>
      <Cell label="기준">{row.basis ?? '확인 중'}</Cell>
      <Cell label="표시"><span className={s.fact} data-status={row.status}>{statuses[row.status][0]}</span></Cell>
      <Cell label="출처">{row.sources.length ? row.sources.map(source).map(ref =>
        <a key={ref.id} href={'#src-' + ref.id}>{ref.title}</a>
      ) : '확인 중'}</Cell>
    </tr>)}</tbody>
  </table>;
}
