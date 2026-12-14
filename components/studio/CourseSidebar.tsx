'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {LessonText} from '@/components/learn/lesson/LessonText';
import {FiCheck,FiPlay} from 'react-icons/fi';
import type {Lesson} from '@/lib/learn/lessons/schema';
import {currentChapter,type CurriculumView} from '@/lib/learn/lessons/curriculum';
import {parseResume,type LessonResume} from '@/lib/learn/lessons/lesson-clock';
import {formatTimelineTime} from '@/lib/learn/lessons/timeline';
import type {LessonRoute} from '@/lib/learn/lessons/route';
import {LessonThumbnail} from '@/components/learn/lesson/LessonThumbnail';
import type {LessonHost} from '@/lib/learn/professors/host';
import styles from './sidebar.module.css';

const STATE_LABEL={done:'할 수 있어요',repair:'보강 필요',new:'처음'} as const;

/**
 * 왼쪽 패널. 추천(route)이 있으면 주인공은 "지금 필요한 강의"이고 팩 순서 목록(전체 과정)은 접어 둔다.
 * 추천이 없으면(능력 연결이 없는 강의, 팩 밖) 지금까지처럼 학습 목표와 전체 과정을 편 채로 보여 준다.
 */
export function CourseSidebar({lesson,course,time=0,total=1,host,route,diagnosticHint=false}:{lesson:Lesson;course?:CurriculumView;time?:number;total?:number;index?:number;onSelectScene?:(index:number)=>void;/** 강의를 맡은 교수 */host?:Pick<LessonHost,'name'|'subject'|'portrait'>;/** 이 학습자에게 지금 필요한 강의 */route?:LessonRoute;/** 진단 전 수강생에게 진단 안내를 보여 준다 */diagnosticHint?:boolean}){
  const chapter=course?currentChapter(course.curriculum,lesson.id):undefined;
  const [expanded,setExpanded]=useState<Record<string,boolean>>({}),[resume,setResume]=useState<LessonResume|null>(null);
  const storageKey='studio.chapters:'+(course?.curriculum.id??lesson.pack_id);
  useEffect(()=>{try{setExpanded({...JSON.parse(localStorage.getItem(storageKey)??'{}'),...(chapter===undefined?{}:{[chapter]:true})});setResume(parseResume(localStorage.getItem('studio.lastLesson')));}catch{}},[storageKey,chapter]);
  const toggle=(no:number,open:boolean)=>setExpanded(old=>{const next={...old,[no]:open};try{localStorage.setItem(storageKey,JSON.stringify(next));}catch{}return next;});
  const row=(id:string,title:string,worked=false)=>{const completed=course?.completed?.includes(id)??false,current=id===lesson.id,available=current||course?.available.includes(id);const body=<><i aria-hidden="true">{completed&&<FiCheck/>}</i><span>{title}{completed&&<span className={styles.srOnly}> · 학습 완료</span>}{!available&&<small>준비 중</small>}</span></>;return <li key={id} data-current={current} data-completed={completed} data-worked={worked}>{current?<span aria-current="page">{body}</span>:available?<Link href={'/learn/lesson/'+encodeURIComponent(id)+(course?.query?'?'+course.query:'')}>{body}</Link>:<span aria-disabled="true">{body}</span>}</li>;};
  const progress=total>0?Math.max(0,Math.min(100,time/total*100)):0,goalText=lesson.goal??lesson.intro;
  const lessonHref=(id:string)=>'/learn/lesson/'+encodeURIComponent(id)+(course?.query?'?'+course.query:'');
  const recommended=!!route&&route.cards.length>0;
  return <aside className={styles.sidebar} aria-label="과정">
    <div className={styles.brand}><Link href="/learn" aria-label="학습 홈"><Image src="/brand/symbol.svg" alt="노베이스구조대" width={25} height={33} priority/><span>학습 스튜디오</span></Link></div>
    <section className={styles.current}><p>지금 듣는 강의</p><h2>{lesson.title}</h2>
      {host&&<div className={styles.host}>{host.portrait&&<Image src={host.portrait.src} alt="" width={40} height={40}/>}<span><b>{host.name}</b>{host.subject&&<small>{host.subject}</small>}</span></div>}
      {!route&&goalText&&<><h3>학습 목표</h3><div className={styles.goal}><LessonText authored text={goalText}/></div></>}
      <div className={styles.progress}><progress aria-label="강 전체 진행률" max={100} value={progress}/><span>{Math.round(progress)}%{total>1&&<> · 남은 시간 {formatTimelineTime(Math.max(0,total-time))}</>}</span></div></section>
    {route&&route.gains.length>0&&<section className={styles.gains} aria-label="이 강의로 얻는 능력"><h3>이 강의로 얻는 능력</h3>
      {goalText&&<div className={styles.goal}><LessonText authored text={goalText}/></div>}
      <ul>{route.gains.map(ability=><li key={ability.id} data-state={ability.state}><i aria-hidden="true"/><span><LessonText authored text={ability.label}/></span>{route.personal&&<small>{STATE_LABEL[ability.state]}</small>}</li>)}</ul></section>}
    {recommended&&<section className={styles.route} aria-label="지금 필요한 강의"><h3>지금 필요한 강의</h3>
      {route!.goal&&<p className={styles.routeGoal}>목표: <LessonText authored text={route!.goal.label}/>{route!.goal.remaining>0&&<> · 남은 능력 {route!.goal.remaining}개</>}</p>}
      <ol>{route!.cards.map((card,i)=>{const body=<><LessonThumbnail lessonId={card.lessonId} title={card.title} thumb={card.thumb} state={card.available?undefined:'soon'} sizes="120px"/><span className={styles.cardText}>{i===0&&<em>다음은 이 강의</em>}<strong>{card.title}</strong>{card.thumb?.professor&&<span className={styles.cardHost}>{card.thumb.professor}</span>}<span className={styles.cardReason}>{card.available?card.reason.text:'강의 준비 중'}</span></span></>;return <li key={card.lessonId} data-first={i===0} data-reason={card.reason.kind}>{card.available?<Link href={lessonHref(card.lessonId)}>{body}</Link>:<span aria-disabled="true">{body}</span>}</li>;})}</ol>
      {diagnosticHint&&!route!.personal&&<Link className={styles.hint} href="/learn">진단하면 건너뛸 강의를 알려 드려요</Link>}
      {route!.skipped.length>0&&<details className={styles.skipped}><summary>{route!.skipped.length}개 강의는 건너뛰었어요<span>⌄</span></summary><p>이미 할 수 있는 능력이에요. 듣고 싶으면 눌러요.</p><ul>{route!.skipped.map(row=><li key={row.lessonId}><Link href={lessonHref(row.lessonId)}><LessonThumbnail lessonId={row.lessonId} title={row.title} thumb={row.thumb} state="done" sizes="120px"/><span className={styles.cardText}><strong>{row.title}</strong>{row.thumb?.professor&&<span className={styles.cardHost}>{row.thumb.professor}</span>}</span></Link></li>)}</ul></details>}
    </section>}
    {course&&<details className={styles.all} open={!recommended||undefined}><summary>전체 과정<span>⌄</span></summary><nav aria-label="전체 교육 과정">
      {resume&&(resume.lessonId===lesson.id||course.available.includes(resume.lessonId))&&<Link className={styles.resume} href={'/learn/lesson/'+encodeURIComponent(resume.lessonId)+'?resume=1'}><FiPlay/><span>이어서 학습<small>{resume.title} · {formatTimelineTime(resume.time)}</small></span></Link>}
      {course.curriculum.chapters.map(ch=><details key={ch.no} open={expanded[ch.no]??ch.no===chapter} onToggle={e=>{if((expanded[ch.no]??ch.no===chapter)!==e.currentTarget.open)toggle(ch.no,e.currentTarget.open);}}><summary>{String(ch.no).padStart(2,'0')}　{ch.title}<span>⌄</span></summary><ul>{ch.items.flatMap(i=>[row(i.lesson_id,(i.no>0?i.no+' ':'')+i.title),...(i.worked??[]).map(w=>row(w.lesson_id,w.title,true))])}</ul></details>)}
    </nav></details>}
  </aside>;
}
