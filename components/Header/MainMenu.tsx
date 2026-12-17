'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiExternalLink } from 'react-icons/fi';
import { mainNavigation, type MainNavigationItem } from '@/content/navigation';
import { getNavigationTrail } from '@/lib/main-navigation';
import styles from './Header.module.css';

/** 메인 메뉴 항목. PC 사이드바·상단 바와 모바일 메뉴가 함께 쓴다. */
export default function MainMenu({ isLoggedIn = false, mobile = false, onNavigate }: { isLoggedIn?: boolean; mobile?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const trail = getNavigationTrail(pathname);
  const current = trail[trail.length - 1];
  const entry = (item: MainNavigationItem, depth: number) => {
    const base = mobile ? styles.sidebarLink : styles.navLink;
    const body = <><item.icon className={styles.menuIcon} aria-hidden="true" /><span>{item.label}</span></>;
    if (!item.href) return <p className={`${base} ${styles.menuLabel}`} data-depth={depth}>{body}</p>;
    if (item.comingSoon) return <p className={`${base} ${styles.menuLabel}`} data-depth={depth} data-soon="">{body}<span className={styles.soon}>준비 중</span></p>;
    if (item.href.startsWith('http')) return <a href={item.href} target="_blank" rel="noopener" onClick={onNavigate} data-depth={depth} className={base} aria-label={`${item.label} (새 탭에서 열림)`}>
      {body}<span className={styles.external} aria-hidden="true"><FiExternalLink /></span>
    </a>;
    return <Link href={item.href} onClick={onNavigate} data-depth={depth} data-trail={trail.includes(item) && item !== current ? '' : undefined}
      aria-current={item === current ? pathname === item.href ? 'page' : 'location' : undefined}
      className={`${base} ${item === current ? mobile ? styles.sidebarLinkActive : styles.navLinkActive : ''}`}>{body}</Link>;
  };
  const list = (items: MainNavigationItem[], depth = 0) => <ul className={depth ? styles.children : styles.items}>
    {items.map(item => <li key={item.label}>
      {entry(item, depth)}
      {item.children && list(item.children, depth + 1)}
    </li>)}
  </ul>;
  return <nav className={mobile ? styles.sidebarNav : styles.nav} aria-label={mobile ? '모바일 메뉴' : '주 메뉴'}>
    {mainNavigation.filter(group => isLoggedIn || !group.memberOnly).map(group => <div key={group.title} className={styles.group}>
      <p className={styles.groupTitle}><span>{group.title}</span></p>
      {list(group.items)}
    </div>)}
  </nav>;
}
