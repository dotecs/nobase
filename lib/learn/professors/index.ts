import registry from '../../../content/professors/professors.json' with {type:'json'};
import topics from '../../../content/curricula/lesson-topics.json' with {type:'json'};
import master from '../../../content/curricula/master.json' with {type:'json'};
import {professorsSchema} from './schema';
const professors=professorsSchema.parse(registry).professors;
export const professorById=(id:string)=>professors.find(professor=>professor.id===id);
export const professorForSubject=(id:string)=>professors.find(professor=>professor.subject_ids.includes(id));
/** 소단원 키 → 과목. 키의 앞머리는 과목 id가 아닐 수 있어(예: linear → func) 마스터 목록에서 찾는다. */
const subjectOfTopic=(key:string)=>(master.subjects as {id:string;units:{topics:{key:string}[]}[]}[]).find(subject=>subject.units.some(unit=>unit.topics.some(topic=>topic.key===key)))?.id;
export function professorForLesson(lessonId:string){
 const key=(topics.lessons as Record<string,string[]>)[lessonId]?.[0],subject=key?subjectOfTopic(key):undefined;
 return subject?professorForSubject(subject):undefined;
}
