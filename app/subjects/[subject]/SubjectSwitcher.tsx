'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { FiArrowLeft, FiChevronDown, FiChevronRight } from 'react-icons/fi';
import styles from './subject.module.css';

type Subject = { id: string; title: string; cover: string; style: CSSProperties };

/** 표지 맨 위의 위치 표시. 과목 이름을 누르면 전체 과목 화면을 줄인 선택 창이 펼쳐진다. */
export function SubjectSwitcher({ current, subjects }: { current: string; subjects: Subject[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const panelId = useId();
  const title = subjects.find(subject => subject.id === current)?.title;
  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  return <nav ref={root} className={styles.trail} aria-label="현재 위치">
    <Link className={styles.back} href="/subjects" aria-label="전체 과목으로 돌아가기"><FiArrowLeft aria-hidden="true" /></Link>
    <ol>
      <li><Link href="/subjects">전체 과목</Link></li>
      <li aria-current="page"><FiChevronRight aria-hidden="true" />
        <button type="button" className={styles.switch} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(value => !value)}>
          {title}<span className={styles.switchHint}>다른 과목</span><FiChevronDown aria-hidden="true" />
        </button>
      </li>
    </ol>
    {/* 큰 표지 그림 여덟 장은 창을 열 때만 불러온다. */}
    {open && <div id={panelId} className={styles.picker} role="group" aria-label="다른 과목으로 이동">
      <div className={styles.miniWall}>
        {subjects.map(subject => <Link key={subject.id} href={'/subjects/' + subject.id} className={styles.miniPanel} style={subject.style}
          aria-current={subject.id === current ? 'page' : undefined} onClick={() => setOpen(false)}>
          <Image src={subject.cover} alt="" unoptimized fill sizes="280px" />
          <span className={styles.miniShade} aria-hidden="true" />
          <span className={styles.miniTitle}>{subject.title}{subject.id === current && <small>보는 중</small>}</span>
        </Link>)}
      </div>
    </div>}
  </nav>;
}
