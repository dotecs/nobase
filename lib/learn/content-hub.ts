import type {Catalog} from './lessons/master';
import type {Atlas} from './lessons/ability-atlas';
import type {ProfessorRow} from './professors/personas';
import {professorCover,shippedBackground} from './professors/assets';
import {professorIntroVoice} from './professors/audio-assets';

/** 어드민 '과목별 콘텐츠' 화면의 자료. 과목 하나에 담당 교수, 강의 제작 현황, 능력 수, 어셋 준비 상태를 모은다. */
export type HubAsset={key:'cover'|'portrait'|'background'|'voice'|'introVoice'|'music';label:string;ready:boolean};
export type HubSubject={
 id:string;title:string;optional:boolean;
 professor:{id:string;name:string;registered:boolean;cover:string|null}|null;
 topics:number;covered:number;lessons:number;drafts:number;
 abilities:number;taught:number;
 assets:HubAsset[];
};

/** 교수 한 명의 어셋 준비 상태. 파일은 저장소(public/learn/professors)와 등록부(learn_professors) 둘 중 한 곳에 있으면 준비된 것으로 본다. */
export function professorAssets(row:Pick<ProfessorRow,'id'|'voice'|'background'|'music'|'portrait'>):HubAsset[]{
 return [
  {key:'cover',label:'커버',ready:!!professorCover(row.id)},
  {key:'portrait',label:'초상화',ready:!!row.portrait},
  {key:'background',label:'강의실 배경',ready:!!row.background||!!shippedBackground(row.id)},
  {key:'voice',label:'목소리',ready:!!row.voice},
  {key:'introVoice',label:'소개 음성',ready:!!professorIntroVoice(row.id)},
  {key:'music',label:'인트로 음악',ready:!!row.music},
 ];
}

export function hubSubjects(catalog:Catalog,atlas:Atlas,rows:ProfessorRow[]):HubSubject[]{
 return catalog.subjects.map(subject=>{
  const row=rows.find(entry=>entry.subject_id===subject.id);
  // 한 강의가 여러 소단원에 걸릴 수 있어 id로 한 번만 센다.
  const lessons=new Map(subject.units.flatMap(unit=>unit.topics.flatMap(topic=>topic.lessons)).map(lesson=>[lesson.id,lesson]));
  const totals=atlas.subjects.find(entry=>entry.id===subject.id)?.totals;
  return {
   id:subject.id,title:subject.title,optional:subject.optional,
   professor:row?{id:row.id,name:row.name,registered:row.registered,cover:professorCover(row.id)?.src??null}:null,
   topics:subject.topics,covered:subject.covered,lessons:lessons.size,drafts:[...lessons.values()].filter(lesson=>lesson.status==='draft').length,
   abilities:totals?.abilities??0,taught:totals?.taught??0,
   assets:row?professorAssets(row):[],
  };
 });
}

/** 과목 하나만 담은 커리큘럼. 과목 상세의 강의 탭에서 전체 커리큘럼 화면과 같은 트리를 쓴다. */
export function subjectCatalog(catalog:Catalog,subjectId:string):Catalog|null{
 const subject=catalog.subjects.find(entry=>entry.id===subjectId);
 if(!subject)return null;
 const lessons=new Map(subject.units.flatMap(unit=>unit.topics.flatMap(topic=>topic.lessons)).map(lesson=>[lesson.id,lesson]));
 return {subjects:[subject],unplaced:[],totals:{subjects:1,units:subject.units.length,topics:subject.topics,covered:subject.covered,lessons:lessons.size,inPack:[...lessons.values()].filter(lesson=>lesson.packs.length).length}};
}
