import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { ABILITIES, abilityById, abilityProblems, conceptAbilityIds, legacyAbilityIds, lessonAbilityIds, packAbilityIds } from './abilities';
import { packById } from './packs';

const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));

describe('표준 성취 능력', () => {
  it('능력 목록과 연결표가 서로 맞는다', () => {
    expect(abilityProblems()).toEqual([]);
  });

  it('능력 id는 팩 이름을 담지 않고 주제 key와 순번으로만 정해진다', () => {
    expect(ABILITIES[0]).toMatchObject({ id: 'a.basic.number.01', topic: 'basic.number', text: '자연수, 정수, 유리수, 무리수, 실수의 포함 관계를 설명할 수 있다.' });
    expect(ABILITIES.some(ability => /root-math|free-/.test(ability.id))).toBe(false);
  });

  it('모든 주제에 능력이 있다 (단원 종합 제외)', () => {
    const topics = json('content/curricula/master.json').subjects.flatMap((s: { units: { topics: { key: string; title: string }[] }[] }) => s.units.flatMap(u => u.topics));
    const covered = new Set(ABILITIES.map(ability => ability.topic));
    expect(topics.filter((t: { key: string; title: string }) => t.title !== '단원 종합' && !covered.has(t.key))).toEqual([]);
  });

  it('옛 능력 45개가 모두 표준 능력에 연결된다', () => {
    const ids = readFileSync('content/learn/packs/root-math/abilities.yaml', 'utf8').split(/\r?\n/).flatMap(line => line.match(/^- id: (.+)$/)?.[1] ?? []);
    expect(ids).toHaveLength(45);
    expect(ids.filter(id => !legacyAbilityIds('root-math', id).length)).toEqual([]);
    expect(legacyAbilityIds('root-math', '13-1').map(id => abilityById(id)?.topic)).toEqual(['basic.func.comp']);
  });

  it('모든 개념 노드와 강의가 표준 능력에 연결된다', () => {
    const nodes: { id: string }[] = json('content/concepts/root-math.json').nodes;
    expect(nodes.filter(node => !conceptAbilityIds(node.id).length)).toEqual([]);
    const lessons = readdirSync('content/lessons').filter(name => name.endsWith('.json')).map(name => json(`content/lessons/${name}`).id as string);
    expect(lessons.filter(id => !lessonAbilityIds(id).length)).toEqual([]);
  });

  it('팩이 다루는 능력은 팩에 든 강의에서 따라 나온다', () => {
    const covered = packAbilityIds(packById('free-root-math')!);
    expect(covered).toContain('a.quad.ineq.04');
    expect(covered).not.toContain('a.rational.graph.01');
    expect(new Set(covered).size).toBe(covered.length);
  });
});
