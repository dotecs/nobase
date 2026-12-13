import {lessonDb} from '@/lib/learn/lessons/data';
import {buildCatalog,lessonStates} from '@/lib/learn/lessons/master';
import {buildAtlas} from '@/lib/learn/lessons/ability-atlas';
import {professorRows} from '@/lib/learn/professors/personas';
import {requireCoach} from '@/lib/learn/runtime';
import {professorsDb} from './professors/server';

/** '과목별 콘텐츠' 허브와 과목 상세가 함께 읽는 자료: 커리큘럼(강의 상태), 능력 도감, 교수 등록부. */
export async function loadContent(){
 await requireCoach();
 const [lessons,rows]=await Promise.all([
  lessonDb().from('learn_lessons').select('id,version,title,kind,status').order('id').order('version'),
  professorRows(professorsDb()),
 ]);
 if(lessons.error)throw lessons.error;
 const states=lessonStates(lessons.data??[]);
 return {catalog:buildCatalog(states),atlas:buildAtlas(states),rows};
}
