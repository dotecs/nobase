import type { IconType } from 'react-icons';
import { FiBell, FiBookOpen, FiGrid, FiHome, FiLayers, FiMonitor, FiPlayCircle, FiShuffle, FiTarget } from 'react-icons/fi';
import { programs, type ProgramCategory } from './programs';

export interface MainNavigationItem {
  label: string;
  href: string;
  icon: IconType;
  /** href 아래가 아니지만 이 메뉴에 속하는 화면. */
  also?: RegExp;
  children?: MainNavigationItem[];
}
export interface MainNavigationGroup {
  title: string;
  items: MainNavigationItem[];
  /** 로그인한 사람에게만 보인다. */
  memberOnly?: boolean;
}

const programIcons: Record<ProgramCategory, IconType> = { 'ssit-admission': FiTarget, university: FiBookOpen, transfer: FiShuffle };
/** 과정마다 더 있는 하위 페이지. 메인 메뉴와 과정 서브 메뉴(lib/course-navigation.ts)가 함께 쓴다. */
export const programPages: Partial<Record<string, MainNavigationItem[]>> = {
  'n-training': [{ label: '무료 강의', href: '/free', icon: FiPlayCircle }],
  'transfer-math': [{ label: '전체 과목', href: '/subjects', icon: FiLayers }],
};

/**
 * 사이트 구조를 그대로 옮긴 메인 메뉴. 여기만 고치면 PC 사이드바와 모바일 메뉴 전체에 반영된다.
 * 과정은 content/programs.ts에서 가져온다. 페이지로 가는 링크만 두고, 수강 조건이 있어 누구에게나 열리지 않는 화면은 내 강의실에서 들어간다.
 */
export const mainNavigation: MainNavigationGroup[] = [
  { title: '둘러보기', items: [
    { label: '홈', href: '/', icon: FiHome },
    { label: '학습 프로그램', href: '/courses', icon: FiGrid,
      children: [...programs].filter(program => !program.comingSoon).sort((a, b) => a.sortOrder - b.sortOrder).map(program => ({
        label: program.title, href: `/courses/${program.slug}`, icon: programIcons[program.category], children: programPages[program.slug],
      })) },
  ] },
  { title: '내 학습', memberOnly: true, items: [
    { label: '내 강의실', href: '/dashboard', icon: FiMonitor, also: /^\/(learn|lessons|booking|workbook|courses\/[^/]+\/cohorts)(\/|$)/ },
    { label: '공지사항', href: '/announcements', icon: FiBell },
  ] },
];
