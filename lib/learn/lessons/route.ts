import type { AbilityState } from '../types';
import { ABILITY_RELATIONS, SUBJECT_GOALS, abilityCatalogById, planAbilityPath, type AbilityRelation } from '../ability-relations';
import { abilitiesOfTopic, lessonAbilityIds } from './abilities';
import { LESSON_TOPICS } from './master';
import type { CurriculumView } from './curriculum';
import type { LessonThumb } from '../professors/assets';

/**
 * 강의실 왼쪽 패널의 "지금 필요한 강의" 추천(docs/spec-learning-studio-hud.md 2-2).
 * 안에서는 능력 사이 선수 관계의 차례를 쓰지만, 화면에는 번호 목록이 아니라 이유가 달린 추천으로 나간다.
 * 무엇을 추천할지는 이 규칙이 정한다(같은 입력이면 늘 같은 결과). 순수 함수 — DB를 읽지 않는다.
 */
export type RouteAbilityState = 'done' | 'repair' | 'new';
export type RouteReasonKind = 'repair' | 'next' | 'goal' | 'start' | 'continue';
export type RouteAbility = { id: string; label: string; state: RouteAbilityState };
export type RouteCard = { lessonId: string; title: string; abilities: string[]; reason: { kind: RouteReasonKind; text: string }; available: boolean; /** 썸네일 자료(서버가 채운다) */ thumb?: LessonThumb };
export type LessonRoute = {
  /** 이 강의로 얻는 능력(최대 5개) */
  gains: RouteAbility[];
  /** 목표와 거기까지 남은 능력 수 */
  goal: { id: string; label: string; remaining: number } | null;
  /** 지금 필요한 강의. 첫 장이 "다음은 이 강의"다. */
  cards: RouteCard[];
  /** 이미 할 수 있어서 추천에서 뺀 강의 */
  skipped: { lessonId: string; title: string; thumb?: LessonThumb }[];
  /** 학습자별 판정 자료(능력 상태)가 있었는지. 없으면 화면이 진단 안내를 보여 준다. */
  personal: boolean;
};
export type RouteInput = {
  lessonId: string;
  /** 보는 팩의 강의(팩 순서). 추천할 수 있는 강의의 범위다. */
  lessons: { id: string; title: string; available: boolean }[];
  /** 끝까지 본 강의 */
  completed?: readonly string[];
  /** 표준 능력 id → 상태 */
  states?: Readonly<Record<string, AbilityState>>;
  /** 학습자의 목표 능력(표준 능력 id). 없으면 과목 대표 목표에서 고른다. */
  goal?: string;
  relations?: readonly AbilityRelation[];
};

export const ROUTE_CARD_LIMIT = 4;
const MASTERED: readonly AbilityState[] = ['verified', 'retained'];
/**
 * 화면에 적는 능력 이름. 짧은 이름(label)이 없는 능력은 목록이 문장 앞부분("…을 구")만 돌려주므로
 * 그때는 문장 전체("…을 구할 수 있다")를 쓴다. 짧은 이름을 채우는 일은 기준안의 M4다.
 */
export const routeAbilityLabel = (id: string) => {
  const entry = abilityCatalogById.get(id);
  if (!entry) return id;
  const text = entry.text.replace(/\.$/, '');
  return entry.label !== text && text.startsWith(entry.label) ? text : entry.label;
};
const label = routeAbilityLabel;

/** 강의가 가르치는 표준 능력. 연결표(ability-links.json)가 없으면 소단원(lesson-topics.json)의 능력으로 대신한다. */
export function routeLessonAbilities(lessonId: string): string[] {
  const linked = lessonAbilityIds(lessonId);
  if (linked.length) return linked;
  return (LESSON_TOPICS[lessonId] ?? []).flatMap(topic => abilitiesOfTopic(topic).map(ability => ability.id));
}

/** 팩의 강의를 추천 입력 꼴로 편다(문제풀이 강의 포함, 팩 순서). */
export function routeLessons(course: CurriculumView): RouteInput['lessons'] {
  return course.curriculum.chapters.flatMap(chapter => chapter.items.flatMap(item => [
    { id: item.lesson_id, title: item.title, available: course.available.includes(item.lesson_id) },
    ...(item.worked ?? []).map(worked => ({ id: worked.lesson_id, title: worked.title, available: course.available.includes(worked.lesson_id) })),
  ]));
}

/** 이유 한 줄. 능력 이름은 카드의 능력 줄에 따로 나오므로 문장에 끼워 넣지 않는다(이름이 문장형이면 어색해진다). */
const reasonText = (kind: RouteReasonKind) =>
  kind === 'repair' ? '전에 막혔던 곳이에요. 이것부터 다시 잡아요'
    : kind === 'next' ? '방금 배운 내용에 바로 이어져요'
      : kind === 'goal' ? '목표까지 가는 길에 꼭 필요해요'
        : kind === 'start' ? '이 과목을 시작하는 강의예요'
          : '지금 강의에 이어서 들으면 좋아요';

export function planLessonRoute(input: RouteInput): LessonRoute {
  const relations = input.relations ?? ABILITY_RELATIONS, states = input.states ?? {}, completed = new Set(input.completed ?? []);
  const stateOf = (id: string) => states[id] ?? 'unknown';
  const personal = Object.keys(states).length > 0;
  const abilitiesOf = new Map(input.lessons.map(lesson => [lesson.id, routeLessonAbilities(lesson.id)]));
  if (!abilitiesOf.has(input.lessonId)) abilitiesOf.set(input.lessonId, routeLessonAbilities(input.lessonId));
  const current = abilitiesOf.get(input.lessonId) ?? [];

  // 아는 것: 확인됨·유지됨 능력 + 끝까지 본 강의의 능력. 보강 필요 능력은 봤더라도 아는 것으로 치지 않는다.
  const repairs = Object.keys(states).filter(id => states[id] === 'needs_repair');
  const mastered = new Set(Object.keys(states).filter(id => MASTERED.includes(states[id])));
  const known = new Set(mastered);
  for (const id of completed) for (const ability of abilitiesOf.get(id) ?? routeLessonAbilities(id)) if (stateOf(ability) !== 'needs_repair') known.add(ability);

  const gains: RouteAbility[] = current.slice(0, 5).map(id => ({ id, label: label(id), state: stateOf(id) === 'needs_repair' ? 'repair' : mastered.has(id) ? 'done' : 'new' }));

  // 목표: 학습자의 목표 → 이 강의 과목의 대표 목표 중 아직 못 하는 첫째 → 팩에서 가장 뒤 강의의 마지막 능력.
  const subject = abilityCatalogById.get(current[0] ?? '')?.subject;
  const packAbilities = input.lessons.flatMap(lesson => abilitiesOf.get(lesson.id) ?? []);
  const goalId = input.goal && abilityCatalogById.has(input.goal) ? input.goal
    : (subject ? SUBJECT_GOALS[subject] ?? [] : []).map(goal => goal.id).find(id => !known.has(id))
    ?? [...packAbilities].reverse().find(id => !known.has(id));
  const path = (target: string, knownSet: ReadonlySet<string>) => { try { return planAbilityPath(target, knownSet, relations).order; } catch { return [target]; } };
  const goalPath = goalId ? path(goalId, known) : [];
  const goal = goalId ? { id: goalId, label: SUBJECT_GOALS[subject ?? '']?.find(row => row.id === goalId)?.label ?? label(goalId), remaining: goalPath.length } : null;

  // 필요한 능력의 차례(안에서만 쓴다): 막힌 능력과 그 선수 → 지금 강의 능력의 바로 다음 → 목표까지 남은 능력.
  const needed: { ability: string; kind: RouteReasonKind; name: string }[] = [], seen = new Set<string>();
  const push = (ability: string, kind: RouteReasonKind, name: string) => { if (!seen.has(ability)) { seen.add(ability); needed.push({ ability, kind, name }); } };
  for (const repair of repairs) for (const ability of path(repair, new Set([...known].filter(id => id !== repair)))) push(ability, 'repair', label(repair));
  const prerequisites = new Map<string, string[]>();
  for (const edge of relations) if (edge.kind === 'prerequisite') prerequisites.set(edge.to, [...(prerequisites.get(edge.to) ?? []), edge.from]);
  const learned = new Set([...known, ...current]);
  for (const from of current) for (const edge of relations) {
    if (edge.kind !== 'prerequisite' || edge.from !== from || known.has(edge.to) || current.includes(edge.to)) continue;
    if ((prerequisites.get(edge.to) ?? []).every(id => learned.has(id))) push(edge.to, 'next', label(from));
  }
  for (const ability of goalPath) if (goal) push(ability, 'goal', goal.label);

  // 능력 → 그 능력을 가르치는 강의(팩 순서에서 아직 안 본 첫 강의). 지금 강의와 끝까지 본 강의는 추천하지 않는다(막힌 능력은 예외).
  const cards: RouteCard[] = [], used = new Set<string>([input.lessonId]);
  const teacher = (ability: string, allowCompleted: boolean) => input.lessons.find(lesson => !used.has(lesson.id) && (allowCompleted || !completed.has(lesson.id)) && (abilitiesOf.get(lesson.id) ?? []).includes(ability));
  const add = (lesson: RouteInput['lessons'][number], kind: RouteReasonKind, name: string, focus?: string) => {
    used.add(lesson.id);
    const own = abilitiesOf.get(lesson.id) ?? [], ordered = focus ? [focus, ...own.filter(id => id !== focus)] : own;
    cards.push({ lessonId: lesson.id, title: lesson.title, abilities: ordered.slice(0, 2).map(label), reason: { kind, text: reasonText(kind) }, available: lesson.available });
  };
  for (const row of needed) {
    if (cards.length >= ROUTE_CARD_LIMIT) break;
    const lesson = teacher(row.ability, row.kind === 'repair');
    if (lesson) add(lesson, row.kind, row.name, row.ability);
  }

  // 이미 할 수 있어서 뺀 강의: 연결된 능력이 모두 확인됨·유지됨이고 아직 보지 않은 강의.
  const skipped = input.lessons.filter(lesson => !used.has(lesson.id) && !completed.has(lesson.id)).filter(lesson => { const own = abilitiesOf.get(lesson.id) ?? []; return own.length > 0 && own.every(id => mastered.has(id)); }).map(lesson => ({ lessonId: lesson.id, title: lesson.title }));
  const skip = new Set(skipped.map(row => row.lessonId));

  // 연결표가 비어 능력으로 고를 수 없으면 팩에서 지금 강의 뒤의 안 본 강의로 채운다(그래도 건너뛴 강의는 뺀다).
  if (cards.length < ROUTE_CARD_LIMIT) {
    const index = input.lessons.findIndex(lesson => lesson.id === input.lessonId);
    const rest = [...input.lessons.slice(index + 1), ...input.lessons.slice(0, Math.max(0, index))];
    const fresh = !personal && completed.size === 0;
    for (const lesson of rest) {
      if (cards.length >= ROUTE_CARD_LIMIT) break;
      if (used.has(lesson.id) || completed.has(lesson.id) || skip.has(lesson.id)) continue;
      add(lesson, cards.length === 0 && fresh && index < 0 ? 'start' : 'continue', '');
    }
  }
  // 들을 수 있는 강의가 맨 앞에 오게 한다(준비 중인 강의가 "다음은 이 강의"가 되지 않게). 같은 무리 안의 차례는 그대로다.
  cards.sort((a, b) => Number(b.available) - Number(a.available));
  return { gains, goal, cards, skipped, personal };
}

/** 추천의 첫 강의로 가는 길(끝 화면의 다음 강의, 이어 듣기). 추천이 없으면 undefined. */
export function routeNext(route: LessonRoute | undefined, query?: string) {
  const card = route?.cards.find(row => row.available);
  return card ? { href: '/learn/lesson/' + encodeURIComponent(card.lessonId) + '?autoplay=1' + (query ? '&' + query : ''), label: '추천 강의로', lessonId: card.lessonId, title: card.title, reason: card.reason.text } : undefined;
}

/** 옛 능력 번호 기준의 상태 행을 표준 능력 상태로 옮긴다. 한 표준 능력에 여러 행이 걸리면 가장 조심스러운 상태를 쓴다. */
export function standardStates(rows: readonly { ability_id: string; state: AbilityState }[], toStandard: (legacyId: string) => string[]): Record<string, AbilityState> {
  const rank: Record<AbilityState, number> = { needs_repair: 0, recheck: 1, unknown: 2, learning: 3, verified: 4, retained: 5 };
  const out: Record<string, AbilityState> = {};
  for (const row of rows) for (const id of row.ability_id.startsWith('a.') ? [row.ability_id] : toStandard(row.ability_id)) if (!(id in out) || rank[row.state] < rank[out[id]]) out[id] = row.state;
  return out;
}
