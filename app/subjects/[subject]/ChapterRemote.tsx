'use client';
import { useEffect, useState } from 'react';
import styles from './subject.module.css';

/** 화면 옆에 떠서 따라다니는 구간 메뉴. 지금 보고 있는 구간을 표시한다. */
export function ChapterRemote({ items }: { items: { id: string; label: string }[] }) {
  const [current, setCurrent] = useState(items[0].id);
  const ids = items.map(item => item.id).join(' ');
  useEffect(() => {
    const sections = ids.split(' ').map(id => document.getElementById(id)).filter(section => !!section);
    if (!sections.length) return;
    // 화면 위쪽 40% 선을 지난 마지막 구간을 현재 구간으로 본다.
    const update = () => {
      const line = window.innerHeight * 0.4;
      setCurrent(sections.reduce((found, section) => section.getBoundingClientRect().top <= line ? section.id : found, sections[0].id));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, [ids]);
  return <nav className={styles.remote} aria-label="과목 소개 구간">
    <ol>{items.map(item => <li key={item.id}>
      <a href={'#' + item.id} aria-current={item.id === current ? 'location' : undefined}>
        <span className={styles.remoteLabel}>{item.label}</span><span className={styles.remoteDot} aria-hidden="true" />
      </a>
    </li>)}</ol>
  </nav>;
}
