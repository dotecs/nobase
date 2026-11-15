'use client';
import {useRouter} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
import type {AtlasSubject} from '@/lib/learn/lessons/ability-atlas';
import {atlasHits,filterAtlasSubject,type AtlasView,type AtlasIndexEntry,type SubjectTab,type AtlasHit,type AtlasSearch} from '@/lib/learn/lessons/ability-atlas-view';
import {AbilityTile,subjectStyle} from './AbilityTile';
import {AbilityDetail} from './AbilityDetail';
import {findAtlasAbilities} from './actions';
import styles from './abilities.module.css';
export type AbilityAtlasProps={subject:AtlasSubject;subjects:SubjectTab[];index:AtlasIndexEntry[];totals:AtlasSubject['totals'];view:AtlasView;activeId:string|null};
export const ATLAS_VIEWS:{id:AtlasView;label:string}[]=[{id:'all',label:'전체'},{id:'taught',label:'강의 있음'},{id:'untaught',label:'강의 없음'},{id:'noicon',label:'아이콘 없음'}];
export function AbilityAtlas({subject,subjects,index,totals,view,activeId}:AbilityAtlasProps){
 const router=useRouter(),shown=filterAtlasSubject(subject,view);
 const [query,setQuery]=useState(''),[search,setSearch]=useState<AtlasSearch|null>(null),[error,setError]=useState('');
 // 고른 능력은 화면 안에서만 바꾼다(주소만 갱신). 과목·보기 전환만 서버에서 새 데이터를 받는다.
 const [active,setActive]=useState<string|null>(activeId);
 const originalSubject=useRef(subject.id),lastActive=useRef<string|null>(null),searchInput=useRef<HTMLInputElement>(null);
 const address=(s:string,v:AtlasView,a:string|null)=>{const query=new URLSearchParams({s,v});if(a)query.set('a',a);return '/admin/learn/abilities?'+query.toString();};
 const navigate=(s=subject.id,v=view)=>{setActive(null);router.replace(address(s,v,null),{scroll:false});};
 useEffect(()=>{setActive(activeId);},[activeId,subject.id]);
 useEffect(()=>{
  if(!activeId)return;
  const current=new URLSearchParams(window.location.search);
  if(current.get('s')!==subject.id){current.set('s',subject.id);window.history.replaceState(null,'','/admin/learn/abilities?'+current.toString());}
 },[activeId,subject.id]);
 useEffect(()=>{
  let canceled=false;setError('');setSearch(null);
  const word=query.trim().toLocaleLowerCase();if(!word)return;
  const timer=setTimeout(()=>{
   if(!index.some(a=>[a.id,a.label??'',a.text].some(text=>text.toLocaleLowerCase().includes(word)))){setSearch({total:0,items:[]});return;}
   void findAtlasAbilities(word,view).then(response=>{if(canceled)return;if(response.error)setError(response.error);else setSearch(response.result??{total:0,items:[]});}).catch(()=>{if(!canceled)setError('찾기 결과를 불러오지 못했습니다. 다시 시도해 주세요.');});
  },150);
  return()=>{canceled=true;clearTimeout(timer);};
 },[query,view,index]);
 useEffect(()=>{
  const tile=(id:string|null)=>id?[...document.querySelectorAll<HTMLButtonElement>('[data-ability-id]')].find(el=>el.dataset.abilityId===id):undefined;
  // 고른 타일이 화면 밖이면 보이는 곳으로 옮기고, 닫으면 마지막으로 보던 타일에 초점을 돌려준다.
  if(active){lastActive.current=active;tile(active)?.scrollIntoView({block:'nearest',behavior:'instant'});return;}
  if(!lastActive.current)return;
  (tile(lastActive.current)??searchInput.current)?.focus();lastActive.current=null;
 },[active]);
 const pool=[...atlasHits({subjects:[subject],totals}),...(search?.items??[])],hit=pool.find(h=>h.ability.id===active);
 const visible=query.trim()?search?.items??[]:atlasHits({subjects:[shown],totals});
 const position=visible.findIndex(h=>h.ability.id===active);
 const select=(id:string)=>{const target=pool.find(h=>h.ability.id===id);if(!target)return;setActive(id);window.history.replaceState(null,'',address(target.subject.id,view,id));};
 const close=()=>{setActive(null);window.history.replaceState(null,'',address(query.trim()?originalSubject.current:subject.id,view,null));};
 const changeQuery=(value:string)=>{if(active)close();if(!query.trim()&&value.trim())originalSubject.current=subject.id;setQuery(value);if(!value.trim()&&query.trim())navigate(originalSubject.current,view);};
 return <section className={styles.page}>
  <header className={styles.header}><div><p className={styles.eyebrow}>LEARNING · ABILITY ATLAS</p><h1>성취 능력 도감</h1><p className={styles.summary}>능력 {totals.abilities} · 강의 있음 {totals.taught} · 아이콘 {totals.icons}</p></div><input ref={searchInput} type="search" className={styles.search} aria-label="능력 찾기" placeholder="이름·능력·ID로 전 과목 찾기" value={query} onChange={e=>changeQuery(e.target.value)}/></header>
  {!query.trim()&&<nav className={styles.tabs} aria-label="과목">{subjects.map(s=><button type="button" key={s.id} aria-current={s.id===subject.id?'page':undefined} onClick={()=>navigate(s.id)}>{s.title} <span>{s.totals.abilities}</span>{s.optional&&<small>선택</small>}</button>)}</nav>}
  <div className={styles.filters} role="group" aria-label="보기">{ATLAS_VIEWS.map(v=><button key={v.id} type="button" aria-pressed={v.id===view} onClick={()=>navigate(subject.id,v.id)}>{v.label}</button>)}</div>
  <div className={styles.body} data-detail={!!hit}><div className={styles.results} style={subjectStyle(subject.id)}>
   {query.trim()?(error?<p role="alert">{error}</p>:search?<AtlasResults result={search} query={query.trim()} selected={active} onSelect={select}/>:<p role="status">찾는 중…</p>):<AtlasUnits subject={shown} selected={active} onSelect={select}/>}
  </div>{hit&&<AbilityDetail hit={hit} previous={position>0?visible[position-1].ability.id:null} next={position>=0&&position<visible.length-1?visible[position+1].ability.id:null} onMove={select} onClose={close}/>}</div>
 </section>;
}
export function AtlasResults({result,query,selected,onSelect}:{result:AtlasSearch;query:string;selected:string|null;onSelect:(id:string,button:HTMLButtonElement)=>void}){
 const groups=new Map<string,AtlasHit[]>();for(const hit of result.items){const key=hit.subject.id+'/'+hit.topic.key;groups.set(key,[...(groups.get(key)??[]),hit]);}
 return <><p className={styles.resultCount} role="status">‘{query}’ {result.total}건</p>{result.total>200&&<p className={styles.muted}>앞 200건만 표시합니다. 더 좁혀서 찾아 주세요.</p>}{!result.total&&<p className={styles.empty}>찾는 능력이 없습니다.</p>}{[...groups].map(([key,hits])=><section key={key} className={styles.topic} style={subjectStyle(hits[0].subject.id)}><h3>{hits[0].subject.title} › {hits[0].unit.title} › {hits[0].topic.title}</h3><div className={styles.grid}>{hits.map(h=><AbilityTile key={h.ability.id} ability={h.ability} selected={selected===h.ability.id} onSelect={onSelect}/>)}</div></section>)}</>;
}
export function AtlasUnits({subject,selected,onSelect}:{subject:AtlasSubject;selected:string|null;onSelect:(id:string,button:HTMLButtonElement)=>void}){
 return subject.units.length?<>{subject.units.map(unit=>{const all=unit.topics.flatMap(t=>t.abilities);return <section className={styles.unit} key={unit.id}><header className={styles.unitHead}><h2>{unit.no}. {unit.title}</h2><span>능력 {all.length} · 강의 있음 {all.filter(a=>a.lessons.length).length}</span></header>{unit.topics.map(topic=><section key={topic.key} className={styles.topic}><h3>{topic.title} <span>{topic.abilities.length}</span></h3><div className={styles.grid}>{topic.abilities.map(a=><AbilityTile key={a.id} ability={a} selected={selected===a.id} onSelect={onSelect}/>)}</div></section>)}</section>;})}</>:<p className={styles.empty}>찾는 능력이 없습니다.</p>;
}
