import master from '../../../content/curricula/master.json' with {type:'json'};
import {createAdminSupabaseClient} from '@/lib/supabase-admin';
import {professorForLesson} from './index';
import {professorCover,type ProfessorCover} from './assets';
import {professorRows,rowToProfessor,type ProfessorsClient} from './personas';
import type {ProfessorBackground,ProfessorPortrait} from './schema';

/** 강의 화면에 나가는 교수 정보(도입 화면·위쪽 바·왼쪽 패널·배경음악). 화면에 필요한 것만 담는다. */
export type LessonHost={id:string;name:string;subject:string;background?:ProfessorBackground;portrait?:ProfessorPortrait;/** 강의 커버(도입 화면의 배경) */cover?:ProfessorCover;/** 인트로 곡(도입 화면) */music?:string;/** 강의 중 배경음악. 없으면 인트로 곡을 되풀이한다. */bgm?:string};
/** 인트로 곡 길이(초). 도입 화면에서 이만큼만 튼다 — 기준 8~12초. */
export const INTRO_SECONDS=10;

/**
 * 강의를 맡은 교수. 공식 길(professorForLesson: 소단원 → 과목 → registered=true 교수)만 쓴다.
 * 교수가 없거나 표를 읽지 못하면 undefined — 화면은 교수 칸 없이 지금 모습 그대로다.
 */
export async function lessonHost(lessonId:string,client:ProfessorsClient=createAdminSupabaseClient() as unknown as ProfessorsClient):Promise<LessonHost|undefined>{
 try{
  const rows=(await professorRows(client)).filter(row=>row.registered),professor=professorForLesson(lessonId,rows.map(rowToProfessor));
  if(!professor)return undefined;
  const row=rows.find(entry=>entry.id===professor.id),subject=(master.subjects as {id:string;title:string}[]).find(entry=>entry.id===professor.subject_ids[0])?.title??'';
  return {id:professor.id,name:professor.name,subject,...(professor.background?{background:professor.background}:{}),...(row?.portrait?{portrait:row.portrait}:{}),...(professorCover(professor.id)?{cover:professorCover(professor.id)}:{}),...(professor.music?{music:professor.music.main}:{}),...(professor.music?.bgm?{bgm:professor.music.bgm}:{})};
 }catch{return undefined;}
}
