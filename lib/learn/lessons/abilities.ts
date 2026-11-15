import abilityData from '@/content/curricula/abilities.json';
import linkData from '@/content/curricula/ability-links.json';
import masterData from '@/content/curricula/master.json';
import { PACKS, packLessonIds, type LessonPack } from './packs';

/**
 * 표준 성취 능력. 팩과 무관하게 하나만 있다.
 * 체계는 과목 → 단원 → 주제(master.json) → 능력(abilities.json)의 4단이고,
 * 능력 id는 `a.<주제 key>.<두 자리 순번>`이다. 한번 쓰인 id는 바꾸지 않는다.
 * 팩은 강의 목록만 정하고, 팩이 다루는 능력은 그 강의들에서 따라 나온다.
 */
export type StandardAbility = { id: string; topic: string; text: string };
type Links = { legacy: Record<string, Record<string, string[]>>; concepts: Record<string, string[]>; lessons: Record<string, string[]> };

export const ABILITIES: readonly StandardAbility[] = abilityData.abilities;
const links = linkData as unknown as Links;
const byId = new Map(ABILITIES.map(ability => [ability.id, ability]));

export const abilityById = (id: string) => byId.get(id);
export const abilitiesOfTopic = (topic: string) => ABILITIES.filter(ability => ability.topic === topic);
/** 강의가 다루는 표준 능력 */
export const lessonAbilityIds = (lessonId: string): string[] => links.lessons[lessonId] ?? [];
/** 개념 노드가 해당하는 표준 능력 */
export const conceptAbilityIds = (conceptId: string): string[] => links.concepts[conceptId] ?? [];
/** 옛 능력 번호(learn_abilities.id)가 해당하는 표준 능력. source는 옛 출처 이름(root-math). */
export const legacyAbilityIds = (source: string, legacyId: string): string[] => links.legacy[source]?.[legacyId] ?? [];
/** 팩이 다루는 표준 능력. 팩에 든 강의들의 능력을 모은 것이다. */
export function packAbilityIds(pack: LessonPack): string[] {
  const covered = new Set(packLessonIds(pack).flatMap(lessonAbilityIds));
  return ABILITIES.filter(ability => covered.has(ability.id)).map(ability => ability.id);
}

/** 능력 목록과 연결표의 정합성 검사. 문제가 없으면 빈 배열. */
export function abilityProblems(): string[] {
  const problems: string[] = [];
  const topics = new Set(masterData.subjects.flatMap(subject => subject.units.flatMap(unit => unit.topics.map(topic => topic.key))));
  const seenId = new Set<string>(), seenText = new Set<string>(), count = new Map<string, number>();
  for (const ability of ABILITIES) {
    if (seenId.has(ability.id)) problems.push(`능력 id 중복: ${ability.id}`);
    if (seenText.has(ability.text)) problems.push(`능력 문장 중복: ${ability.text}`);
    seenId.add(ability.id); seenText.add(ability.text);
    if (!topics.has(ability.topic)) problems.push(`master.json에 없는 주제: ${ability.id}`);
    const order = (count.get(ability.topic) ?? 0) + 1; count.set(ability.topic, order);
    if (ability.id !== `a.${ability.topic}.${String(order).padStart(2, '0')}`) problems.push(`id가 주제·순번과 다름: ${ability.id}`);
    if (!ability.text.endsWith('수 있다.')) problems.push(`"~할 수 있다."로 끝나지 않음: ${ability.id}`);
  }
  const check = (where: string, ids: string[]) => {
    if (!ids.length) problems.push(`연결된 능력 없음: ${where}`);
    for (const id of ids) if (!byId.has(id)) problems.push(`없는 능력 id: ${where} → ${id}`);
    if (new Set(ids).size !== ids.length) problems.push(`능력 id 중복 연결: ${where}`);
  };
  for (const [source, map] of Object.entries(links.legacy)) for (const [id, ids] of Object.entries(map)) check(`legacy ${source}/${id}`, ids);
  for (const [id, ids] of Object.entries(links.concepts)) check(`concept ${id}`, ids);
  for (const [id, ids] of Object.entries(links.lessons)) check(`lesson ${id}`, ids);
  for (const pack of PACKS) for (const id of packLessonIds(pack)) if (!links.lessons[id]) problems.push(`팩 ${pack.id}의 강의에 능력 연결 없음: ${id}`);
  return problems;
}
