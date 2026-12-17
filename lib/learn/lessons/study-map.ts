import type { AbilityState } from '../types';
import { unitCover } from '../professors/assets';
import { MASTER, LESSON_TOPICS } from './master';
import { routeAbilityLabel, routeLessonAbilities, type RouteAbilityState } from './route';
import type { CurriculumView } from './curriculum';

/**
 * 강의 화면 맨 위 바가 보여 주는 "수강 지도": 지금 듣는 수강 상품과, 그 안의 전 과목 → 대단원 → 소단원 → 강의 → 능력.
 * 과목·대단원·소단원은 전 과목 마스터 목록에서, 강의는 지금 보는 과정(팩)에서, 능력 상태는 학습자 기록에서 온다.
 * 순수 함수다(서버에서 한 번 만들어 화면에 넘긴다).
 */
export type StudyMapAbility = { label: string; state: RouteAbilityState };
export type StudyMapLesson = { id: string; title: string; available: boolean; completed: boolean; current: boolean; abilities: StudyMapAbility[] };
export type StudyMapTopic = { title: string; lessons: StudyMapLesson[] };
export type StudyMapUnit = { no: number; title: string; /** 대단원 그림 */ cover?: string; topics: StudyMapTopic[] };
export type StudyMapSubject = {
  id: string; title: string; optional: boolean; /** 지금 듣는 강의가 든 과목 */ current: boolean;
  /** 볼 수 있는 강의 수 / 그중 다 본 강의 수 */ lessons: number; done: number; /** 이 과목에서 다음에 들을 강의(없으면 준비 중인 과목) */ next?: string;
  professor?: string; cover?: string; units: StudyMapUnit[];
};
export type StudyMap = { product: { title: string; lessons: number; done: number }; subjects: StudyMapSubject[] };
export type SubjectHost = { professor?: string; cover?: string };

const MASTERED: readonly AbilityState[] = ['verified', 'retained'];
const ABILITY_LIMIT = 6;

/**
 * 수강 상품의 이름. 같은 강의라도 어디서 듣느냐에 따라 다르다.
 *   bySubject(환승수학): 지금 듣는 과목을 "마렌 토브의 수학 기초"처럼 교수와 과목으로 적고, 진도도 그 과목만 센다.
 *   그 밖(뇌지컬 트레이닝의 무료 강의, 관리자 미리보기): 과정(팩)의 이름과 진도를 그대로 쓴다("뿌리깊은수학").
 */
export function buildStudyMap({ course, lessonId, states = {}, hosts = {}, bySubject = false }: { course: CurriculumView; lessonId: string; states?: Record<string, AbilityState>; hosts?: Record<string, SubjectHost>; bySubject?: boolean }): StudyMap {
  const entries = course.curriculum.chapters.flatMap(ch => ch.items.flatMap(item => [{ id: item.lesson_id, title: item.title }, ...(item.worked ?? []).map(w => ({ id: w.lesson_id, title: w.title }))]));
  const seen = new Set<string>(), unique = entries.filter(entry => !seen.has(entry.id) && !!seen.add(entry.id));
  const available = new Set([...course.available, lessonId]), completed = new Set(course.completed ?? []);
  const lesson = (entry: { id: string; title: string }): StudyMapLesson => ({
    id: entry.id, title: entry.title, available: available.has(entry.id), completed: completed.has(entry.id), current: entry.id === lessonId,
    abilities: routeLessonAbilities(entry.id).slice(0, ABILITY_LIMIT).map(id => ({ label: routeAbilityLabel(id), state: states[id] === 'needs_repair' ? 'repair' : MASTERED.includes(states[id]) ? 'done' : 'new' })),
  });
  // 강의는 맨 앞 소단원 아래에 한 번만 둔다(한 강의가 여러 소단원을 다뤄도 목록에는 한 번).
  const byTopic = new Map<string, StudyMapLesson[]>();
  for (const entry of unique) { const key = LESSON_TOPICS[entry.id]?.[0]; if (key) byTopic.set(key, [...(byTopic.get(key) ?? []), lesson(entry)]); }
  const subjects = MASTER.map(subject => {
    const units = subject.units.map(unit => ({ no: unit.no, title: unit.title, cover: unitCover(unit.id), topics: unit.topics.map(topic => ({ title: topic.title, lessons: byTopic.get(topic.key) ?? [] })) }));
    const all = units.flatMap(unit => unit.topics.flatMap(topic => topic.lessons)), open = all.filter(entry => entry.available);
    return {
      id: subject.id, title: subject.title, optional: subject.optional, current: all.some(entry => entry.current), lessons: open.length, done: open.filter(entry => entry.completed).length,
      next: (open.find(entry => !entry.completed && !entry.current) ?? open.find(entry => !entry.current))?.id, ...hosts[subject.id], units,
    };
  });
  const current = bySubject ? subjects.find(subject => subject.current) : undefined;
  if (current) return { product: { title: (current.professor ? current.professor + '의 ' : '') + current.title, lessons: current.lessons, done: current.done }, subjects };
  const open = unique.filter(entry => available.has(entry.id));
  return { product: { title: course.curriculum.title, lessons: open.length, done: open.filter(entry => completed.has(entry.id)).length }, subjects };
}
