'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import {FiPlay} from 'react-icons/fi';
import {LessonText} from '@/components/learn/lesson/LessonText';
import type {LessonHost} from '@/lib/learn/professors/host';
import styles from './intro.module.css';

/** 인트로 곡 음량과 페이드(초). 곡은 "강의 시작"을 누른 뒤에만 튼다 — 브라우저가 누르지 않은 소리를 막는다. */
export const INTRO_VOLUME=.6,INTRO_FADE_IN=.4,INTRO_FADE_OUT=1.5;
/** 곡이 없거나 배경음악을 끈 경우 표지를 보여 주는 시간(초). */
export const INTRO_SILENT_SECONDS=1.5;
/** 인트로 곡의 지금 음량: 0.4초에 걸쳐 올리고 마지막 1.5초에 내린다. */
export function introVolume(elapsed:number,seconds:number,peak=INTRO_VOLUME){
 if(elapsed<=0||elapsed>=seconds)return 0;
 return peak*Math.max(0,Math.min(1,elapsed/INTRO_FADE_IN,(seconds-elapsed)/INTRO_FADE_OUT));
}
/** "11분 40초 · 8장면" */
export function introMeta(totalMs:number,scenes:number){
 const seconds=Math.round(totalMs/1000),minutes=Math.floor(seconds/60),rest=seconds%60;
 return [(minutes?minutes+'분 ':'')+(rest||!minutes?rest+'초':''),scenes+'장면'].map(text=>text.trim()).filter(Boolean).join(' · ');
}

/**
 * 도입 화면: 교수의 강의 커버를 배경으로 깔고 그 위에 초상과 "강의 시작"을 둔다(커버가 없으면 스튜디오 바탕).
 * 커버 위에서는 테마와 상관없이 어두운 막 + 밝은 글자다 — 그림 위 글자가 늘 읽혀야 한다.
 * 누르면 교수 인트로 곡을 seconds초 틀고 강의로 넘어간다(onDone).
 * 표지를 다시 누르거나 스페이스·"건너뛰기"를 누르면 바로 넘어간다.
 */
export function StudioIntro({host,title,goal,meta,seconds,music,onDone}:{host:Pick<LessonHost,'name'|'subject'|'portrait'|'cover'|'music'>;title:string;goal?:string;meta:string;seconds:number;/** 배경음악을 켜 두었는지 */music:boolean;onDone:()=>void}){
 const [started,setStarted]=useState(false),[leaving,setLeaving]=useState(false),audio=useRef<HTMLAudioElement>(null),finished=useRef(false),button=useRef<HTMLButtonElement>(null),done=useRef(onDone);done.current=onDone;
 const finish=useCallback(()=>{if(finished.current)return;finished.current=true;audio.current?.pause();setLeaving(true);done.current();},[]);
 const withMusic=music&&!!host.music;
 useEffect(()=>{button.current?.focus({preventScroll:true});},[]);
 useEffect(()=>{
  if(!started)return;
  const length=withMusic?seconds:INTRO_SILENT_SECONDS,begin=performance.now(),element=audio.current;let frame=0;
  if(withMusic&&element){element.volume=0;void element.play().catch(()=>{ /* 소리가 막혀도 표지는 정해진 시간 뒤에 넘어간다. */ });}
  const tick=()=>{const elapsed=(performance.now()-begin)/1000;if(withMusic&&element)element.volume=introVolume(elapsed,length);if(elapsed>=length){finish();return;}frame=requestAnimationFrame(tick);};
  frame=requestAnimationFrame(tick);
  return()=>cancelAnimationFrame(frame);
 },[started,withMusic,seconds,finish]);
 useEffect(()=>{const key=(event:KeyboardEvent)=>{if(event.code!=='Space'||(event.target as HTMLElement).closest?.('button'))return;event.preventDefault();event.stopPropagation();if(started)finish();else setStarted(true);};document.addEventListener('keydown',key,true);return()=>document.removeEventListener('keydown',key,true);},[started,finish]);
 return <div className={styles.intro} role="dialog" aria-modal="true" aria-label="강의 도입" data-started={started} data-leaving={leaving} data-cover={!!host.cover} onClick={()=>{if(started)finish();}}>
  {host.cover&&<Image className={styles.cover} src={host.cover.src} alt="" fill sizes="100vw" priority/>}
  {host.portrait&&<div className={styles.portrait}><Image src={host.portrait.src} alt={host.name+' 교수'} width={host.portrait.width} height={host.portrait.height} priority/></div>}
  <div className={styles.text}>
   <p className={styles.eyebrow}>{[host.subject,host.name].filter(Boolean).join(' · ')}</p>
   <h2>{title}</h2>
   {goal&&<div className={styles.goal}><LessonText authored text={goal}/></div>}
   <button ref={button} type="button" className={styles.start} disabled={started} onClick={event=>{event.stopPropagation();setStarted(true);}}><FiPlay aria-hidden="true"/><span>{started?'곧 시작해요':'강의 시작'}</span></button>
   <p className={styles.meta}>{meta}</p>
  </div>
  <button type="button" className={styles.skip} onClick={event=>{event.stopPropagation();finish();}}>건너뛰기</button>
  {host.music&&<audio ref={audio} hidden src={host.music} preload="auto" data-studio-intro-music/>}
 </div>;
}
