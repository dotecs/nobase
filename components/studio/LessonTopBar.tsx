'use client';
import {useEffect,useId,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {FiSearch,FiHome,FiChevronDown,FiCheck,FiPlay} from 'react-icons/fi';
import {LessonText} from '@/components/learn/lesson/LessonText';
import type {StudyMap,StudyMapSubject,StudyMapLesson} from '@/lib/learn/lessons/study-map';
import {currentChapter,type CurriculumView} from '@/lib/learn/lessons/curriculum';
import styles from './topbar.module.css';

export type TopBarLesson={id:string;label:string;chapter:string;available:boolean;completed:boolean;current:boolean};
const squeeze=(text:string)=>text.toLowerCase().replace(/\s+/g,'');
/** 과정의 강의를 검색용 한 줄 목록으로 편다. */
export function topBarLessons(course:CurriculumView,lessonId:string):TopBarLesson[]{
 const row=(id:string,label:string,chapter:string)=>({id,label,chapter,available:id===lessonId||course.available.includes(id),completed:course.completed?.includes(id)??false,current:id===lessonId});
 return course.curriculum.chapters.flatMap(ch=>ch.items.flatMap(item=>[row(item.lesson_id,(item.no>0?item.no+'강 ':'')+item.title,ch.title),...(item.worked??[]).map(w=>row(w.lesson_id,w.title,ch.title))]));
}
/** 검색어에 맞는 강의. 검색어가 없으면 지금 듣는 단원의 강의를 보여 준다. */
export function searchLessons(lessons:TopBarLesson[],query:string,chapter?:string,limit=8){
 const q=squeeze(query);
 if(!q)return lessons.filter(lesson=>!chapter||lesson.chapter===chapter).slice(0,limit);
 return lessons.filter(lesson=>squeeze(lesson.label).includes(q)||squeeze(lesson.chapter).includes(q)).sort((a,b)=>Number(b.available)-Number(a.available)).slice(0,limit);
}
/**
 * 강의 화면 맨 위 바. 지금 듣는 수강 상품을 보여 주고 다른 강의·과목으로 옮겨 가는 자리다.
 *   왼쪽: 학습 홈 · 수강 상품(누르면 아래로 펼쳐져 전 과목 → 과정 → 능력을 보여 준다)
 *   가운데: 강의 검색
 * 검색 칸을 누르면 지금 단원의 강의가, 글자를 치면 과정 전체에서 맞는 강의가 뜬다.
 */
export function LessonTopBar({course,lessonId,map}:{course?:CurriculumView;lessonId:string;/** 수강 지도(수강 상품 · 전 과목 · 과정 · 능력) */map?:StudyMap}){
 const id=useId(),root=useRef<HTMLDivElement>(null),[query,setQuery]=useState(''),[open,setOpen]=useState(false),[active,setActive]=useState(0);
 const lessons=useMemo(()=>course?topBarLessons(course,lessonId):[],[course,lessonId]);
 const chapter=useMemo(()=>{if(!course)return undefined;const no=currentChapter(course.curriculum,lessonId);return course.curriculum.chapters.find(ch=>ch.no===no)?.title;},[course,lessonId]);
 const results=useMemo(()=>searchLessons(lessons,query,chapter),[lessons,query,chapter]);
 const href=(lesson:TopBarLesson)=>'/learn/lesson/'+encodeURIComponent(lesson.id)+(course?.query?'?'+course.query:'');
 useEffect(()=>{if(!open)return;const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false);};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);},[open]);
 const go=(lesson?:TopBarLesson)=>{if(!lesson||!lesson.available||lesson.current)return;setOpen(false);window.location.assign(href(lesson));};
 const key=(e:React.KeyboardEvent)=>{e.stopPropagation();if(e.key==='ArrowDown'){e.preventDefault();setOpen(true);setActive(i=>Math.min(results.length-1,i+1));}else if(e.key==='ArrowUp'){e.preventDefault();setActive(i=>Math.max(0,i-1));}else if(e.key==='Enter'){e.preventDefault();go(results[active]??results.find(lesson=>lesson.available&&!lesson.current));}else if(e.key==='Escape'){e.preventDefault();setQuery('');setOpen(false);(e.target as HTMLElement).blur();}};
 return <nav className={styles.bar} aria-label="강의 이동">
  <span className={styles.lead}><Link className={styles.brand} href="/learn" aria-label="학습 홈"><Image src="/brand/symbol.svg" alt="" width={22} height={29} priority/>{!map&&<span>학습 스튜디오</span>}</Link>{map&&<StudyMapMenu map={map} query={course?.query}/>}</span>
  {course&&<div ref={root} className={styles.search} data-open={open}>
   <FiSearch aria-hidden="true"/>
   <input type="search" role="combobox" aria-label="강의 검색" aria-expanded={open} aria-controls={id} aria-autocomplete="list" placeholder="강의 검색" autoComplete="off" value={query} onChange={e=>{setQuery(e.target.value);setActive(0);setOpen(true);}} onFocus={()=>setOpen(true)} onKeyDown={key} onKeyUp={e=>e.stopPropagation()}/>
   {open&&<div id={id} className={styles.results} role="listbox" aria-label={query.trim()?'검색 결과':(chapter??'강의')}>
    <p>{query.trim()?'검색 결과':chapter?'지금 단원 · '+chapter:'강의'}</p>
    {results.length===0?<span className={styles.empty}>맞는 강의가 없어요</span>:results.map((lesson,i)=>{const body=<><b>{lesson.label}</b><small>{lesson.current?'지금 듣는 강의':!lesson.available?'준비 중':lesson.completed?'학습 완료':lesson.chapter}</small></>;return lesson.available&&!lesson.current?<Link key={lesson.id} role="option" aria-selected={i===active} data-active={i===active} href={href(lesson)} onClick={()=>setOpen(false)} onPointerEnter={()=>setActive(i)}>{body}</Link>:<span key={lesson.id} role="option" aria-selected={false} aria-disabled="true" data-current={lesson.current}>{body}</span>;})}
   </div>}
  </div>}
  <Link className={styles.home} href="/learn"><FiHome aria-hidden="true"/><span>학습 홈</span></Link>
 </nav>;
}

const ABILITY_STATE={done:'할 수 있어요',repair:'보강 필요',new:'처음'} as const;
/** 수강 상품 버튼과, 아래로 펼쳐지는 수강 지도(왼쪽 과목 목록 · 오른쪽 그 과목의 과정과 능력). */
export function StudyMapMenu({map,query,defaultOpen=false}:{map:StudyMap;query?:string;defaultOpen?:boolean}){
 const id=useId(),root=useRef<HTMLDivElement>(null),[open,setOpen]=useState(defaultOpen),[picked,setPicked]=useState<string|null>(null);
 const subject=map.subjects.find(entry=>entry.id===picked)??map.subjects.find(entry=>entry.current)??map.subjects.find(entry=>entry.lessons>0)??map.subjects[0];
 const href=(lessonId:string)=>'/learn/lesson/'+encodeURIComponent(lessonId)+(query?'?'+query:'');
 useEffect(()=>{if(!open)return;const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false);};const key=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.stopPropagation();setOpen(false);}};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key,true);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key,true);};},[open]);
 const current=map.subjects.find(entry=>entry.current);
 return <div ref={root} className={styles.product} data-open={open}>
  <button type="button" className={styles.productButton} aria-expanded={open} aria-controls={id} aria-haspopup="dialog" onClick={()=>setOpen(value=>!value)}><span><b>{map.product.title}</b><small>{current&&!map.product.title.endsWith(current.title)?current.title+' · ':''}{map.product.lessons}강 중 {map.product.done}강 완료</small></span><FiChevronDown aria-hidden="true"/></button>
  {open&&subject&&<div id={id} className={styles.map} role="dialog" aria-label="수강 과정">
   <div className={styles.subjects} role="tablist" aria-label="과목" aria-orientation="vertical">{map.subjects.map(entry=><button key={entry.id} type="button" role="tab" aria-selected={entry.id===subject.id} data-current={entry.current} data-empty={entry.lessons===0} onClick={()=>setPicked(entry.id)}>
    <span className={styles.subjectCover}>{entry.cover&&<Image src={entry.cover} alt="" fill sizes="72px"/>}</span>
    <span className={styles.subjectText}><b>{entry.title}{entry.current&&<em>수강 중</em>}</b><small>{[entry.professor,entry.lessons>0?'강의 '+entry.lessons+'개'+(entry.done>0?' · '+entry.done+'개 완료':''):'준비 중'].filter(Boolean).join(' · ')}</small></span>
   </button>)}</div>
   <SubjectCourse subject={subject} href={href} onNavigate={()=>setOpen(false)}/>
  </div>}
 </div>;
}
function SubjectCourse({subject,href,onNavigate}:{subject:StudyMapSubject;href:(lessonId:string)=>string;onNavigate:()=>void}){
 const lessonRow=(lesson:StudyMapLesson)=>{const body=<><span className={styles.lessonTitle}><i aria-hidden="true">{lesson.completed&&<FiCheck/>}</i><b>{lesson.title}</b><small>{lesson.current?'지금 듣는 강의':!lesson.available?'준비 중':lesson.completed?'학습 완료':''}</small></span>{lesson.abilities.length>0&&<span className={styles.abilities}>{lesson.abilities.map((ability,i)=><span key={i} data-state={ability.state} title={ABILITY_STATE[ability.state]}><LessonText authored text={ability.label}/></span>)}</span>}</>;
  return <li key={lesson.id} data-current={lesson.current} data-completed={lesson.completed}>{lesson.available&&!lesson.current?<Link href={href(lesson.id)} onClick={onNavigate}>{body}</Link>:<span aria-disabled={!lesson.available||undefined} aria-current={lesson.current?'page':undefined}>{body}</span>}</li>;};
 return <div className={styles.course} role="tabpanel" aria-label={subject.title}>
  <header><div><h3>{subject.title}</h3><p>{[subject.professor,subject.lessons>0?'강의 '+subject.lessons+'개 · '+subject.done+'개 완료':'강의 준비 중'].filter(Boolean).join(' · ')}</p></div>{subject.next&&<Link className={styles.start} href={href(subject.next)} onClick={onNavigate}><FiPlay aria-hidden="true"/>{subject.current?'다음 강의 듣기':subject.done>0?'이어 듣기':'이 과목 시작하기'}</Link>}</header>
  <p className={styles.legend} aria-hidden="true"><span data-state="done">할 수 있어요</span><span data-state="repair">보강 필요</span><span data-state="new">처음</span></p>
  {subject.units.map(unit=>{const lessons=unit.topics.flatMap(topic=>topic.lessons),waiting=unit.topics.filter(topic=>topic.lessons.length===0);return <section key={unit.no} className={styles.unit} data-empty={lessons.length===0}>
   <h4>{unit.cover&&<span className={styles.unitCover}><Image src={unit.cover} alt="" fill sizes="96px"/></span>}<span>{String(unit.no).padStart(2,'0')}</span>{unit.title}</h4>
   {lessons.length>0&&<ul>{lessons.map(lessonRow)}</ul>}
   {waiting.length>0&&<p className={styles.waiting}>{lessons.length>0?'준비 중 · ':''}{waiting.map(topic=>topic.title).join(' · ')}</p>}
  </section>;})}
 </div>;
}
