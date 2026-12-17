'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { signOutLocal } from '@/lib/logout';
import { MobileAccountFooter } from './MobileAccountFooter';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle';
import BrandLogo from '@/components/BrandLogo/BrandLogo';
import AccountDropdown from './AccountDropdown';
import MainMenu from './MainMenu';
import { FiLogIn, FiMenu, FiX } from 'react-icons/fi';
import styles from './Header.module.css';
import glass from '@/styles/glass.module.css';

interface HeaderProps {
  glassHeader?: boolean;
  userName?: string | null;
  isLoggedIn?: boolean;
  userRole?: 'student' | 'admin';
  /** rail: PC에서 올리면 펼쳐지는 왼쪽 사이드바(기본). bar: 자체 사이드바가 있는 화면용 상단 바. 1100px 이하와 터치 화면은 둘 다 상단 바다. */
  variant?: 'rail' | 'bar';
}

export default function Header({ userName, isLoggedIn, userRole, glassHeader = false, variant = 'rail' }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const useGlassHeader = glassHeader || pathname === '/' || pathname === '/courses' || pathname === '/booking' || /^\/courses\/[^/]+(?:\/pricing)?$/.test(pathname);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [compactLogo, setCompactLogo] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  useEffect(() => { setIsMobileMenuOpen(false); }, [pathname]);
  useEffect(() => {
    const updateLogo = () => setCompactLogo(window.scrollY > 48);
    updateLogo();
    window.addEventListener('scroll', updateLogo, { passive: true });
    return () => window.removeEventListener('scroll', updateLogo);
  }, [pathname]);
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const previous = document.body.style.overflow;
    const trigger = menuButton.current;
    document.body.style.overflow = 'hidden';
    const items = () => Array.from(sidebar.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? []);
    items()[0]?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMobileMenuOpen(false);
      if (event.key === 'Tab') {
        const links = items(), first = links[0], last = links[links.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', keydown);
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', keydown); trigger?.focus(); };
  }, [isMobileMenuOpen]);
  const handleLogout = async () => {
    await signOutLocal();
    setIsMobileMenuOpen(false); router.push('/login'); router.refresh();
  };
  return <>
    <header data-scrolled={compactLogo} data-main-rail={variant === 'rail' ? '' : undefined} className={`${styles.header} ${variant === 'rail' ? styles.rail : ''} ${useGlassHeader ? glass.glassBar : styles.solid}`}>
      <Link href="/" className={styles.logo} data-compact={compactLogo}><BrandLogo compact={compactLogo} /></Link>
      <MainMenu isLoggedIn={isLoggedIn} />
      <div className={styles.userSection}>
        {isLoggedIn ? <AccountDropdown userName={userName} userRole={userRole} onLogout={handleLogout} />
          : <><div className={styles.themeRow}><ThemeToggle /><span>화면 테마</span></div><Link href="/login" className={styles.navLink}><FiLogIn className={styles.menuIcon} aria-hidden="true" /><span>로그인</span></Link></>}
        <button ref={menuButton} className={styles.hamburgerButton} onClick={() => setIsMobileMenuOpen(value => !value)} aria-label="메뉴 열기" aria-expanded={isMobileMenuOpen} aria-controls="mobile-navigation"><FiMenu size={24} /></button>
      </div>
    </header>
    {isMobileMenuOpen && <><div className={styles.overlay} onClick={() => setIsMobileMenuOpen(false)} />
      <aside ref={sidebar} id="mobile-navigation" className={`${styles.sidebar} ${styles.sidebarOpen}`} role="dialog" aria-modal="true" aria-label="전체 메뉴">
        <div className={styles.sidebarHeader}><span className={styles.sidebarUserName}>{userName}</span><button className={styles.closeButton} onClick={() => setIsMobileMenuOpen(false)} aria-label="메뉴 닫기"><FiX size={24} /></button></div>
        <MainMenu mobile isLoggedIn={isLoggedIn} onNavigate={() => setIsMobileMenuOpen(false)} />
        <MobileAccountFooter isLoggedIn={!!isLoggedIn}/>
      </aside></>}
  </>;
}
