import {createAdminSupabaseClient} from '@/lib/supabase-admin';
import {loadRegistry,professorForLesson} from './index';
import type {ProfessorsClient} from './personas';
import type {ProfessorBackground} from './schema';

/**
 * 강의를 맡은 교수의 스튜디오 배경(스펙 6-1). 공식 길(professorForLesson: 소단원 키 → 과목 → registered=true 교수)만 쓴다.
 * 교수가 없거나, 배경이 없거나, 표를 읽지 못하면 undefined — 화면은 지금 배경 그대로다.
 */
export async function lessonBackground(lessonId:string,client:ProfessorsClient=createAdminSupabaseClient() as unknown as ProfessorsClient):Promise<ProfessorBackground|undefined>{
 try{return professorForLesson(lessonId,await loadRegistry(client))?.background;}
 catch{return undefined;}
}
