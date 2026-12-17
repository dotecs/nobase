import { mainNavigation, type MainNavigationItem } from '@/content/navigation';

const withTrails = (items: MainNavigationItem[], parents: MainNavigationItem[] = []): MainNavigationItem[][] =>
  items.flatMap(item => [[...parents, item], ...withTrails(item.children ?? [], [...parents, item])]);
const trails = withTrails(mainNavigation.flatMap(group => group.items));

/** 현재 주소에 해당하는 메뉴까지의 경로(상위 → 현재). 가장 구체적인 메뉴 하나만 고른다. */
export function getNavigationTrail(pathname: string): MainNavigationItem[] {
  const last = (trail: MainNavigationItem[]) => trail[trail.length - 1];
  const href = (trail: MainNavigationItem[]) => last(trail).href ?? '';
  return trails.find(trail => last(trail).also?.test(pathname))
    ?? trails.filter(trail => href(trail) && (pathname === href(trail) || (href(trail) !== '/' && pathname.startsWith(`${href(trail)}/`))))
      .sort((a, b) => href(b).length - href(a).length)[0]
    ?? [];
}
