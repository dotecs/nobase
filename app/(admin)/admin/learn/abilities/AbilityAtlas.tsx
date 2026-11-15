'use client';
import {useRouter} from 'next/navigation';
import type {AtlasSubject} from '@/lib/learn/lessons/ability-atlas';
import {filterAtlasSubject,type AtlasView,type AtlasIndexEntry,type SubjectTab} from '@/lib/learn/lessons/ability-atlas-view';
import {AbilityTile,subjectStyle} from './AbilityTile';
import styles from './abilities.module.css';
export type AbilityAtlasProps={subject:AtlasSubject;subjects:SubjectTab[];index:AtlasIndexEntry[];totals:AtlasSubject['totals'];view:AtlasView;activeId:string|null};
export const ATLAS_VIEWS:{id:AtlasView;label:string}[]=[{id:'all',label:'전체'},{id:'taught',label:'강의 있음'},{id:'untaught',label:'강의 없음'},{id:'noicon',label:'아이콘 없음'}];
export function AbilityAtlas({subject,subjects,totals,view,activeId}:AbilityAtlasProps){
 const router=useRouter(),shown=filterAtlasSubject(subject,view);
 const navigate=(s=subject.id,v=view,a:string|null=null)=>{const query=new URLSearchParams({s,v});if(a)query.set('a',a);router.replace('/admin/learn/abilities?'+query.toString(),{scroll:false});};
 return <section className={styles.page}>
  <header className={styles.header}><div><p className={styles.eyebrow}>LEARNING · ABILITY ATLAS</p><h1>성취 능력 도감</h1><p className={styles.summary}>능력 {totals.abilities} · 강의 있음 {totals.taught} · 아이콘 {totals.icons}</p></div></header>
  <nav className={styles.tabs} aria-label="과목">{subjects.map(s=><button type="button" key={s.id} aria-current={s.id===subject.id?'page':undefined} onClick={()=>navigate(s.id)}>{s.title} <span>{s.totals.abilities}</span>{s.optional&&<small>선택</small>}</button>)}</nav>
  <div className={styles.filters} role="group" aria-label="보기">{ATLAS_VIEWS.map(v=><button key={v.id} type="button" aria-pressed={v.id===view} onClick={()=>navigate(subject.id,v.id)}>{v.label}</button>)}</div>
  <div style={subjectStyle(subject.id)}><AtlasUnits subject={shown} selected={activeId} onSelect={id=>navigate(subject.id,view,id)}/></div>
 </section>;
}
export function AtlasUnits({subject,selected,onSelect}:{subject:AtlasSubject;selected:string|null;onSelect:(id:string,button:HTMLButtonElement)=>void}){
 return subject.units.length?<>{subject.units.map(unit=>{const all=unit.topics.flatMap(t=>t.abilities);return <section className={styles.unit} key={unit.id}><header className={styles.unitHead}><h2>{unit.no}. {unit.title}</h2><span>능력 {all.length} · 강의 있음 {all.filter(a=>a.lessons.length).length}</span></header>{unit.topics.map(topic=><section key={topic.key} className={styles.topic}><h3>{topic.title} <span>{topic.abilities.length}</span></h3><div className={styles.grid}>{topic.abilities.map(a=><AbilityTile key={a.id} ability={a} selected={selected===a.id} onSelect={onSelect}/>)}</div></section>)}</section>;})}</>:<p className={styles.empty}>찾는 능력이 없습니다.</p>;
}
