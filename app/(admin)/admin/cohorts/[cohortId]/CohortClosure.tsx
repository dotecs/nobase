'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { closeCohort, reopenCohort } from './actions';
import { closeConfirmationValid } from '@/lib/cohort-closure';
import styles from './endCohortEnrollments.module.css';

type Props = { cohortId: string; title: string; closedAt: string | null; closedByName: string | null; closedReason: string | null; activeCount: number | null };

/** 기수 종료·재개. 종료는 수강 상태를 바꾸지 않고 기수 전체의 접근만 막는다. */
export default function CohortClosure({ cohortId, title, closedAt, closedByName, closedReason, activeCount }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false), [reason, setReason] = useState(''), [confirmation, setConfirmation] = useState(''), [message, setMessage] = useState('');
  const [pending, startTransition] = useTransition();
  const closed = Boolean(closedAt);
  const valid = closeConfirmationValid(title, confirmation, reason);
  const reset = () => { setOpen(false); setReason(''); setConfirmation(''); };
  const run = (action: () => Promise<{ ok: boolean; message: string }>) => {
    if (pending) return;
    startTransition(async () => {
      try {
        const result = await action();
        setMessage(result.message);
        if (result.ok) { reset(); router.refresh(); }
      } catch { setMessage('요청을 처리하지 못했습니다. 기수 상태를 확인해 주세요.'); }
    });
  };
  const students = activeCount === null ? '수강 중 인원을 불러오지 못했습니다' : `현재 수강 중 ${activeCount}명`;

  return <section className={styles.section} aria-label="기수 종료">
    <h2>기수 종료 (접근 차단)</h2>
    {closed
      ? <>
        <p><strong>종료된 기수입니다.</strong> {new Date(closedAt!).toLocaleString('ko-KR')}{closedByName ? ` · ${closedByName}` : ''}</p>
        {closedReason && <p>사유: {closedReason}</p>}
        <p>이 기수의 학생은 강의 자료, 학습 서비스, 자료 다운로드에 접근할 수 없습니다. 수강 상태와 학습 기록은 그대로 보존돼 있어, 재개하면 종료 전과 같은 상태로 돌아갑니다.</p>
        <button type="button" disabled={pending} onClick={() => { setOpen(true); setMessage(''); }}>기수 재개</button>
        {open && <div className={styles.panel} role="group" aria-label="기수 재개 확인">
          <p><strong>{title} · {students}</strong></p>
          <p>재개하면 수강 중인 학생의 접근이 바로 다시 열립니다.</p>
          <label htmlFor="cohort-reopen-reason">재개 사유 (선택, 200자 이내)</label>
          <textarea id="cohort-reopen-reason" maxLength={200} value={reason} disabled={pending} onChange={event => setReason(event.target.value)} />
          <div className={styles.buttons}>
            <button type="button" disabled={pending} onClick={() => run(() => reopenCohort({ cohortId, reason: reason.trim() || undefined }))}>{pending ? '재개 중…' : '확인 · 기수 재개'}</button>
            <button type="button" disabled={pending} onClick={reset}>취소</button>
          </div>
        </div>}
      </>
      : <>
        <p>기수를 종료하면 이 기수의 학생은 강의 자료, 학습 서비스, 자료 다운로드에 더는 접근할 수 없습니다. 수강 상태와 학습 기록은 바뀌지 않으며, 언제든 재개할 수 있습니다. 같은 강좌의 다른 열린 기수에도 수강 중인 학생은 계속 이용합니다.</p>
        <button type="button" disabled={pending} onClick={() => { setOpen(true); setMessage(''); }}>이 기수 종료</button>
        {open && <div className={styles.panel} role="group" aria-label="기수 종료 확인">
          <p><strong>{title} · {students}</strong></p>
          <p>종료 즉시 위 학생들의 접근이 차단됩니다. 신규 수강 신청도 받지 않습니다.</p>
          <label htmlFor="cohort-close-reason">종료 사유 (필수, 2~200자)</label>
          <textarea id="cohort-close-reason" maxLength={200} value={reason} disabled={pending} onChange={event => setReason(event.target.value)} />
          <label htmlFor="cohort-close-confirmation">확인하려면 기수명 “{title}”을 그대로 입력해 주세요.</label>
          <input id="cohort-close-confirmation" autoComplete="off" value={confirmation} disabled={pending} onChange={event => setConfirmation(event.target.value)} />
          <div className={styles.buttons}>
            <button type="button" disabled={pending || !valid} onClick={() => run(() => closeCohort({ cohortId, reason, confirmation }))}>{pending ? '종료 중…' : '확인 · 기수 종료'}</button>
            <button type="button" disabled={pending} onClick={reset}>취소</button>
          </div>
        </div>}
      </>}
    {message && <p role="status">{message}</p>}
  </section>;
}
