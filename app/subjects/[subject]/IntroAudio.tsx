'use client';
import { useCallback,useEffect,useRef,useState } from 'react';
import { FiPlay,FiVolume2,FiVolumeX } from 'react-icons/fi';
import styles from './subject.module.css';

const MUTE_KEY='nobase-subject-intro-muted';
/** 과목 표지의 음악. 교수 인사말 음성은 표지에서 틀지 않는다. */
export function IntroAudio({musicSrc}:{musicSrc?:string}){
 const music=useRef<HTMLAudioElement>(null);
 const mounted=useRef(false),attempt=useRef(0);
 const [muted,setMuted]=useState(false);
 const [blocked,setBlocked]=useState(false),[paused,setPaused]=useState(false),[error,setError]=useState('');
 const start=useCallback(async()=>{
  const run=++attempt.current,element=music.current;
  setBlocked(false);setPaused(false);setError('');
  if(!element||!musicSrc)return;
  element.volume=.18;
  if(!element.getAttribute('src'))element.src=musicSrc;
  let failure:{name?:string}|null=null;
  try{await element.play();}catch(reason){failure=reason as {name?:string};}
  if(!mounted.current){element.pause();return;}
  if(run!==attempt.current||!failure)return;
  if(failure.name==='NotAllowedError'){element.pause();setBlocked(true);}
  else if(failure.name!=='AbortError'){setError('소리를 불러오지 못했어요. 다시 눌러 주세요.');setPaused(true);}
 },[musicSrc]);
 useEffect(()=>{
  mounted.current=true;
  let savedMute=false;try{savedMute=sessionStorage.getItem(MUTE_KEY)==='true';}catch{}
  setMuted(savedMute);if(music.current)music.current.muted=savedMute;
  const m=music.current;
  const pause=()=>{++attempt.current;m?.pause();if(mounted.current)setPaused(true);};
  const hidden=()=>{if(document.hidden)pause();};
  if(!document.hidden)void start();else setPaused(true);
  document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',pause);
  return()=>{mounted.current=false;pause();document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',pause);};
 },[start]);
 function toggleMute(){const next=!muted;setMuted(next);if(music.current)music.current.muted=next;try{sessionStorage.setItem(MUTE_KEY,String(next));}catch{}}
 if(!musicSrc)return null;
 return <div className={styles.introAudio}>
  <div className={styles.mediaButtons}>
   <button type="button" onClick={toggleMute} aria-pressed={muted} aria-label={muted?'소리 켜기':'음소거'}>{muted?<FiVolumeX aria-hidden="true"/>:<FiVolume2 aria-hidden="true"/>}{muted?'소리 켜기':'음소거'}</button>
   {(blocked||paused)&&<button type="button" onClick={()=>void start()}><FiPlay aria-hidden="true"/>{blocked?'소리와 함께 시작':'소리 다시 재생'}</button>}
  </div>
  {error&&<p className={styles.audioError} role="status">{error}</p>}
  <audio ref={music} preload="none" loop onError={()=>{setError('음악을 불러오지 못했어요.');setPaused(true);}}/>
 </div>;
}
