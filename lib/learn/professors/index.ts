import topics from '../../../content/curricula/lesson-topics.json' with {type:'json'};
import master from '../../../content/curricula/master.json' with {type:'json'};
import {registrySchema,type Professor} from './schema';
import {professorRows,rowToProfessor,type ProfessorsClient} from './personas';

/** 등록부 = learn_professors 표에서 registered=true인 교수. */
export async function loadRegistry(client:ProfessorsClient):Promise<Professor[]>{
 return registrySchema.parse((await professorRows(client)).filter(row=>row.registered).map(rowToProfessor));
}
export const professorById=(professors:Professor[],id:string)=>professors.find(professor=>professor.id===id);
export const professorForSubject=(professors:Professor[],id:string)=>professors.find(professor=>professor.subject_ids.includes(id));
/** 소단원 키 → 과목. 키의 앞머리는 과목 id가 아닐 수 있어(예: linear → func) 마스터 목록에서 찾는다. */
const subjectOfTopic=(key:string)=>(master.subjects as {id:string;units:{topics:{key:string}[]}[]}[]).find(subject=>subject.units.some(unit=>unit.topics.some(topic=>topic.key===key)))?.id;
/** 강의가 든 대단원 id(맨 앞 소단원 기준). */
export function unitForLesson(lessonId:string){
 const key=(topics.lessons as Record<string,string[]>)[lessonId]?.[0];
 return key?(master.subjects as {units:{id:string;topics:{key:string}[]}[]}[]).flatMap(subject=>subject.units).find(unit=>unit.topics.some(topic=>topic.key===key))?.id:undefined;
}
export function professorForLesson(lessonId:string,professors:Professor[]){
 const key=(topics.lessons as Record<string,string[]>)[lessonId]?.[0],subject=key?subjectOfTopic(key):undefined;
 return subject?professorForSubject(professors,subject):undefined;
}
/** 과목별 강의 id 목록(lesson-topics.json 기준). 어드민 교수진 화면에서 담당 강의 수를 보여준다. */
export function lessonIdsBySubject(){
 const out=new Map<string,string[]>();
 for(const [lessonId,keys] of Object.entries(topics.lessons as Record<string,string[]>)){const subject=keys[0]?subjectOfTopic(keys[0]):undefined;if(subject)out.set(subject,[...(out.get(subject)??[]),lessonId]);}
 return out;
}
