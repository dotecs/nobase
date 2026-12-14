'use client';
import {useEffect,useId,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {FiSearch,FiHome} from 'react-icons/fi';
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
 * 강의 화면 맨 위 바. 다른 강의로 옮겨 가는 자리다: 왼쪽 학습 홈, 가운데 강의 검색.
 * 검색 칸을 누르면 지금 단원의 강의가, 글자를 치면 과정 전체에서 맞는 강의가 뜬다.
 */
export function LessonTopBar({course,lessonId}:{course?:CurriculumView;lessonId:string}){
 const id=useId(),root=useRef<HTMLDivElement>(null),[query,setQuery]=useState(''),[open,setOpen]=useState(false),[active,setActive]=useState(0);
 const lessons=useMemo(()=>course?topBarLessons(course,lessonId):[],[course,lessonId]);
 const chapter=useMemo(()=>{if(!course)return undefined;const no=currentChapter(course.curriculum,lessonId);return course.curriculum.chapters.find(ch=>ch.no===no)?.title;},[course,lessonId]);
 const results=useMemo(()=>searchLessons(lessons,query,chapter),[lessons,query,chapter]);
 const href=(lesson:TopBarLesson)=>'/learn/lesson/'+encodeURIComponent(lesson.id)+(course?.query?'?'+course.query:'');
 useEffect(()=>{if(!open)return;const outside=(e:PointerEvent)=>{if(!root.current?.contains(e.target as Node))setOpen(false);};document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);},[open]);
 const go=(lesson?:TopBarLesson)=>{if(!lesson||!lesson.available||lesson.current)return;setOpen(false);window.location.assign(href(lesson));};
 const key=(e:React.KeyboardEvent)=>{e.stopPropagation();if(e.key==='ArrowDown'){e.preventDefault();setOpen(true);setActive(i=>Math.min(results.length-1,i+1));}else if(e.key==='ArrowUp'){e.preventDefault();setActive(i=>Math.max(0,i-1));}else if(e.key==='Enter'){e.preventDefault();go(results[active]??results.find(lesson=>lesson.available&&!lesson.current));}else if(e.key==='Escape'){e.preventDefault();setQuery('');setOpen(false);(e.target as HTMLElement).blur();}};
 return <nav className={styles.bar} aria-label="강의 이동">
  <Link className={styles.brand} href="/learn" aria-label="학습 홈"><Image src="/brand/symbol.svg" alt="" width={22} height={29} priority/><span>학습 스튜디오</span></Link>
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
