'use server';
import {requireCoach,runtimeError} from '@/lib/learn/runtime';
import {lessonDb} from '@/lib/learn/lessons/data';
import {lessonStates} from '@/lib/learn/lessons/master';
import {buildAtlas} from '@/lib/learn/lessons/ability-atlas';
import {searchAtlas,atlasView,type AtlasSearch} from '@/lib/learn/lessons/ability-atlas-view';
/** Read-only search; never ships the full atlas or trusts client authorization. */
export async function findAtlasAbilities(query:string,view:string):Promise<{result?:AtlasSearch;error?:string}>{
 try{
  await requireCoach();
  if(typeof query!=='string'||typeof view!=='string')throw new Error('Invalid atlas search');
  const rows=await lessonDb().from('learn_lessons').select('id,version,title,kind,status').order('id').order('version');
  if(rows.error)throw rows.error;
  return {result:searchAtlas(buildAtlas(lessonStates(rows.data??[])),query,atlasView(view))};
 }catch(error){return {error:runtimeError(error,'admin.abilities')};}
}
