'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  FaThLarge,
  FaBook,
  FaCalendarAlt,
  FaClipboardCheck,
  FaUsers,
  FaQuestionCircle,
  FaArrowLeft,
  FaUserShield,
  FaUserTie,
  FaLayerGroup,
  FaSitemap,
  FaFilm,
} from 'react-icons/fa';
import styles from './admin-shell.module.css';

export interface AdminBadgeCounts {
  pendingEnrollments: number;
  unregisteredUsers: number;
  pendingQuestions: number;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  exact?: boolean;
  /** 이 주소 아래에 있을 때도 켜진 것으로 본다 */
  also?: string;
  badge?: number;
  badgeTone?: 'warn' | 'info';
}

export default function AdminSidebar({ counts }: { counts: AdminBadgeCounts }) {
  const pathname = usePathname();

  // 묶음: 운영(사람·신청) / 강좌(영상 강좌) / 교육 콘텐츠(과목별 어셋).
  // 학습 팩·문항 데이터화·학습자 화면은 메뉴에서만 뺐다. 주소(/admin/learn/packs·authoring·learners)로는 그대로 열린다.
  const groups: { label?: string; items: NavItem[] }[] = [
    { items: [{ href: '/admin', label: '대시보드', icon: <FaThLarge />, exact: true }] },
    {
      label: '운영',
      items: [
        { href: '/admin/enrollments', label: '수강신청 관리', icon: <FaClipboardCheck />, badge: counts.pendingEnrollments, badgeTone: 'warn' },
        { href: '/admin/users', label: '사용자 관리', icon: <FaUsers />, badge: counts.unregisteredUsers, badgeTone: 'info' },
        { href: '/admin/cohorts', label: '기수 관리', icon: <FaCalendarAlt /> },
        { href: '/admin/questions', label: '질문 관리', icon: <FaQuestionCircle />, badge: counts.pendingQuestions, badgeTone: 'warn' },
        { href: '/admin/learn/free-viewers', label: '무료 강의 시청자', icon: <FaUsers /> },
      ],
    },
    { label: '강좌', items: [{ href: '/admin/courses', label: '강좌 관리', icon: <FaBook /> }] },
    {
      label: '교육 콘텐츠',
      items: [
        { href: '/admin/learn', label: '과목별 콘텐츠', icon: <FaLayerGroup />, exact: true, also: '/admin/learn/subjects' },
        { href: '/admin/learn/professors', label: '교수진', icon: <FaUserTie /> },
        { href: '/admin/learn/curriculum', label: '전체 커리큘럼', icon: <FaSitemap /> },
        { href: '/admin/learn/lessons', label: '시각 레슨', icon: <FaFilm /> },
        { href: '/admin/learn/abilities', label: '성취 능력 도감', icon: <FaThLarge /> },
      ],
    },
  ];

  const isActive = (item: NavItem) =>
    (item.also && (pathname === item.also || pathname.startsWith(item.also + '/'))) ||
    (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(item.href + '/'));

  return (
    <aside className={styles.sidebar} aria-label="관리자 메뉴">
      <div className={styles.sidebarTitle}>
        <FaUserShield /> 관리자
      </div>
      <nav className={styles.nav}>
        {groups.map((group, index) => (
          <div key={group.label ?? index} className={styles.navGroup} role="group" aria-label={group.label}>
            {group.label && <div className={styles.navGroupLabel}>{group.label}</div>}
            {group.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navItem} ${isActive(item) ? styles.navActive : ''}`}
                aria-current={isActive(item) ? 'page' : undefined}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span className={styles.navLabel}>{item.label}</span>
                {!!item.badge && item.badge > 0 && (
                  <span className={`${styles.navBadge} ${item.badgeTone === 'info' ? styles.navBadgeInfo : ''}`}>
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      <div className={styles.sidebarFooter}>
        <Link href="/dashboard" className={styles.navItem}>
          <span className={styles.navIcon}>
            <FaArrowLeft />
          </span>
          <span className={styles.navLabel}>학생 화면으로</span>
        </Link>
      </div>
    </aside>
  );
}
