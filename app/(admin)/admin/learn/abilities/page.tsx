import {requireCoach,runtimeError} from '@/lib/learn/runtime';
import {lessonDb} from '@/lib/learn/lessons/data';
import {lessonStates} from '@/lib/learn/lessons/master';
import {buildAtlas} from '@/lib/learn/lessons/ability-atlas';
import {atlasPageData,atlasView} from '@/lib/learn/lessons/ability-atlas-view';
import {AbilityAtlas} from './AbilityAtlas';
import styles from './abilities.module.css';
export const metadata={title:'성취 능력 도감',robots:{index:false,follow:false}};
export default async function AbilitiesPage({searchParams}:{searchParams:Promise<{s?:string;v?:string;a?:string}>}){
 try{
  await requireCoach();
  const rows=await lessonDb().from('learn_lessons').select('id,version,title,kind,status').order('id').order('version');
  if(rows.error)throw rows.error;
  const query=await searchParams,atlas=buildAtlas(lessonStates(rows.data??[]));
  return <AbilityAtlas {...atlasPageData(atlas,query.s)} view={atlasView(query.v)} activeId={query.a??null}/>;
 }catch(error){return <section className={styles.page}><h1>성취 능력 도감</h1><p role="alert">{runtimeError(error,'admin.abilities')}</p></section>;}
}
