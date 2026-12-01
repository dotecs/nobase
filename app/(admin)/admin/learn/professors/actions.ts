'use server';
import {revalidatePath} from 'next/cache';
import {requireCoach,runtimeError} from '@/lib/learn/runtime';
import {personaSchema,personaToBody,professorRowSchema,rowToPersona,type Persona} from '@/lib/learn/professors/personas';
import {professorsDb} from './server';

/** 교수 한 명의 이름·소개·등록 여부·페르소나를 바꾼다. id·담당 과목·목소리·자산은 바꾸지 않는다. */
export async function savePersona(input:Persona,updatedAt:string):Promise<{error?:string;persona?:Persona;updatedAt?:string}>{
 try{
  const user=await requireCoach();
  const persona=personaSchema.parse(input),client=professorsDb();
  const result=await client.from('learn_professors')
   .update({name:persona.name,intro:persona.intro,registered:persona.registered,persona:personaToBody(persona),updated_at:new Date().toISOString(),updated_by:user.id})
   .eq('id',persona.id).eq('subject_id',persona.subject_id).eq('updated_at',updatedAt)
   .select('*');
  if(result.error)throw result.error;
  if(!result.data?.length)return {error:'다른 곳에서 먼저 고쳤거나 없는 교수입니다. 새로고침한 뒤 다시 고쳐 주세요.'};
  const row=professorRowSchema.parse(result.data[0]);
  revalidatePath('/admin/learn/professors');
  return {persona:rowToPersona(row),updatedAt:row.updated_at};
 }catch(error){
  if(error&&typeof error==='object'&&'issues' in error)return {error:'입력 형식이 맞지 않습니다.'};
  return {error:runtimeError(error,'admin.professors.save')};
 }
}
