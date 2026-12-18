'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { SectionNavigation } from '@/lib/course-navigation';
import styles from './SectionNav.module.css';

/** 메인 메뉴 아래에 붙는 과정별 서브 메뉴. 모든 항목은 페이지로 이동한다. overlay는 어두운 배경 그림 위에 놓일 때 쓴다. */
export default function SectionNav({ title, items, sticky = true, overlay = false }: SectionNavigation & { sticky?: boolean; overlay?: boolean }) {
  const pathname = usePathname();
  // 하위 화면에서는 가장 구체적인 항목 하나를 현재 위치로 표시한다.
  const current = items.filter(item => pathname === item.href || pathname.startsWith(`${item.href}/`)).sort((a, b) => b.href.length - a.href.length)[0];
  return <nav className={`${styles.bar} ${sticky ? '' : styles.static} ${overlay ? styles.overlay : ''}`} aria-label={`${title} 메뉴`}>
    <div className={styles.inner}>
      <span className={styles.title}>{title}</span>
      <ul className={styles.items}>{items.map(item => <li key={item.href}>
        <Link href={item.href} className={styles.link} aria-current={item === current ? pathname === item.href ? 'page' : 'location' : undefined}>{item.label}</Link>
      </li>)}</ul>
    </div>
  </nav>;
}
