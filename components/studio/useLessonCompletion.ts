'use client';
import { useRef, useState } from 'react';

export function useLessonCompletion(onFirstComplete: () => void) {
  const recorded = useRef(false);
  const [completed, setCompleted] = useState(false);
  const [open, setOpen] = useState(false);
  /** 완강만 기록한다(완료 창은 열지 않는다). 마지막 문제를 맞힌 뒤 "계속"을 누르지 않고 나가도 기록이 남는다. */
  const record = () => {
    if (recorded.current) return;
    recorded.current = true;
    setCompleted(true);
    onFirstComplete();
  };
  const show = () => {
    record();
    setOpen(true);
  };
  return { completed, open, show, record, close: () => setOpen(false), onEnded: () => { if (!recorded.current) show(); } };
}
