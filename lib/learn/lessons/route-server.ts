import 'next/headers';
import {createAdminSupabaseClient} from '@/lib/supabase-admin';
import type {AbilityState} from '../types';
import {legacyAbilityIds} from './abilities';
import type {CurriculumView} from './curriculum';
import {planLessonRoute,routeLessons,standardStates,type LessonRoute} from './route';
import {lessonThumbs,subjectHosts} from '../professors/host';
import {buildStudyMap,type StudyMap} from './study-map';

/** 옛 능력 번호의 출처 이름(ability-links.json의 legacy 키). 학습자 상태 표는 이 번호로 적혀 있다. */
const LEGACY_SOURCE='root-math';

/**
 * 이 학습자에게 지금 필요한 강의(왼쪽 패널, 끝 화면, 이어 듣기). 읽기만 한다.
 * 로그인하지 않았거나 상태를 읽지 못하면 본 강의만으로 짠다 — 실패해도 강의는 열려야 한다.
 */
export async function loadLessonRoute(lessonId:string,course:CurriculumView|undefined,userId:string|null):Promise<LessonRoute|undefined>{
 if(!course)return undefined;
 const states=await abilityStates(userId);
 const route=planLessonRoute({lessonId,lessons:routeLessons(course),completed:course.completed,states});
 if(!route.gains.length&&!route.cards.length)return undefined;
 // 목록의 썸네일 자료(교수 커버·이름·과목). 못 읽으면 그림 없는 기본 썸네일로 그려진다.
 const thumbs=await lessonThumbs([...route.cards,...route.skipped].map(row=>row.lessonId));
 return {...route,cards:route.cards.map(card=>({...card,thumb:thumbs[card.lessonId]})),skipped:route.skipped.map(row=>({...row,thumb:thumbs[row.lessonId]}))};
}

/** 학습자의 능력 상태(표준 능력 번호 기준). 읽기만 하고, 못 읽으면 빈 기록이다. */
async function abilityStates(userId:string|null):Promise<Record<string,AbilityState>>{
 if(!userId)return {};
 try{
  const result=await createAdminSupabaseClient().from('learn_ability_states').select('ability_id,state').eq('user_id',userId).limit(2000);
  if(!result.error)return standardStates((result.data??[]) as unknown as {ability_id:string;state:AbilityState}[],id=>legacyAbilityIds(LEGACY_SOURCE,id));
 }catch{ /* 상태 없이 짠다. */ }
 return {};
}

/** 맨 위 바의 수강 지도(수강 상품 · 전 과목 · 과정 · 능력). 읽기만 하고, 실패하면 지도 없이 연다. bySubject면 상품 이름을 교수와 과목으로 적는다(환승수학). */
export async function loadStudyMap(lessonId:string,course:CurriculumView|undefined,userId:string|null,bySubject=false):Promise<StudyMap|undefined>{
 if(!course)return undefined;
 const [states,hosts]=await Promise.all([abilityStates(userId),subjectHosts()]);
 return buildStudyMap({course,lessonId,states,hosts,bySubject});
}
