import master from '@/content/curricula/master.json';
import {requireCoach,runtimeError} from '@/lib/learn/runtime';
import {lessonIdsBySubject} from '@/lib/learn/professors/index';
import {professorRows,rowToPersona} from '@/lib/learn/professors/personas';
import {missingTable,professorsDb} from './server';
import {ProfessorsAdmin,type RegistryStatus} from './ProfessorsAdmin';
import styles from './professors.module.css';

export const metadata={title:'교수진',robots:{index:false,follow:false}};
export const dynamic='force-dynamic';

export default async function ProfessorsPage({searchParams}:{searchParams:Promise<{p?:string}>}){
 try{
  await requireCoach();
  const [rows,query]=await Promise.all([professorRows(professorsDb()),searchParams]);
  const subjectList=master.subjects as {id:string;title:string}[];
  const subjects=Object.fromEntries(subjectList.map(subject=>[subject.id,subject.title]));
  const lessons=lessonIdsBySubject();
  const status:Record<string,RegistryStatus>=Object.fromEntries(rows.map(row=>[row.id,{
   voice:row.voice,background:!!row.background,music:!!row.music,musicMain:row.music?.main??null,musicBgm:row.music?.bgm??null,lessons:lessons.get(row.subject_id)?.length??0,updatedAt:row.updated_at,cardVersion:row.card_version,portrait:row.portrait,
  }]));
  const unassigned=subjectList.filter(subject=>!rows.some(row=>row.subject_id===subject.id)).map(subject=>subject.title);
  return <ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={subjects} status={status} unassigned={unassigned} initial={query.p}/>;
 }catch(error){
  const text=missingTable(error)?'learn_professors 표가 없습니다. 067 마이그레이션을 먼저 적용해 주세요.':runtimeError(error,'admin.professors');
  return <section className={styles.page}><h1>교수진</h1><p role="alert">{text}</p></section>;
 }
}
