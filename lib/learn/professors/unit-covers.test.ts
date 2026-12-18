import {existsSync,readdirSync} from 'node:fs';
import {describe,expect,it} from 'vitest';
import topics from '../../../content/curricula/lesson-topics.json';
import master from '../../../content/curricula/master.json';
import {unitCover} from './assets';
import {unitForLesson} from './index';

const units=master.subjects.flatMap(subject=>subject.units.map(unit=>unit.id));
describe('대단원 그림',()=>{
 it('확률과 통계를 뺀 모든 대단원에 그림 파일이 있고, 남는 파일이 없다',()=>{
  const covers=units.flatMap(id=>unitCover(id)??[]);
  expect(units.filter(id=>!unitCover(id)).every(id=>id.startsWith('prob-'))).toBe(true);
  for(const src of covers)expect(existsSync('public'+src),src).toBe(true);
  expect(readdirSync('public/learn/units').sort()).toEqual(covers.map(src=>src.split('/').at(-1)).sort());
 });
 it('강의는 맨 앞 소단원이 든 대단원의 그림을 쓴다',()=>{
  expect(unitForLesson('rm-01')).toBe('basic-01');expect(unitForLesson('rm-21')).toBe('func-01');expect(unitForLesson('없는 강의')).toBeUndefined();
  for(const id of Object.keys(topics.lessons))expect(unitCover(unitForLesson(id)!),id).toBeTruthy();
 });
});
