'use client';
import { useCallback,useEffect,useRef,useState } from 'react';
import { FiPlay,FiVolume2,FiVolumeX,FiSkipForward } from 'react-icons/fi';
import styles from './subject.module.css';

const MUTE_KEY='nobase-subject-intro-muted';
export function IntroAudio({voiceSrc,musicSrc}:{voiceSrc?:string;musicSrc?:string}){
 const voice=useRef<HTMLAudioElement>(null),music=useRef<HTMLAudioElement>(null);
 const mounted=useRef(false),attempt=useRef(0),voiceFinished=useRef(false);
 const [muted,setMuted]=useState(false),[finished,setFinished]=useState(false);
 const [blocked,setBlocked]=useState(false),[paused,setPaused]=useState(false),[error,setError]=useState('');
 const start=useCallback(async()=>{
  const run=++attempt.current;
  setBlocked(false);setPaused(false);setError('');
  const tracks=[{element:voice.current,src:voiceSrc,volume:.7,enabled:!voiceFinished.current},{element:music.current,src:musicSrc,volume:.18,enabled:true}].filter(track=>track.element&&track.src&&track.enabled);
  const results=await Promise.allSettled(tracks.map(({element,src,volume})=>{
   element!.volume=volume;
   if(!element!.getAttribute('src'))element!.src=src!;
   return element!.play();
  }));
  if(!mounted.current){tracks.forEach(track=>track.element?.pause());return;}
  if(run!==attempt.current)return;
  if(voiceFinished.current)voice.current?.pause();
  const failures=results.filter((result):result is PromiseRejectedResult=>result.status==='rejected');
  if(failures.some(result=>result.reason?.name==='NotAllowedError')){
   tracks.forEach(track=>track.element?.pause());setBlocked(true);
  }else if(failures.some(result=>result.reason?.name!=='AbortError')){
   setError('소리를 불러오지 못했어요. 다시 눌러 주세요.');setPaused(true);
  }
 },[voiceSrc,musicSrc]);
 useEffect(()=>{
  mounted.current=true;
  let savedMute=false;try{savedMute=sessionStorage.getItem(MUTE_KEY)==='true';}catch{}
  setMuted(savedMute);if(voice.current)voice.current.muted=savedMute;if(music.current)music.current.muted=savedMute;
  const v=voice.current,m=music.current;
  const pause=()=>{++attempt.current;v?.pause();m?.pause();if(mounted.current)setPaused(true);};
  const hidden=()=>{if(document.hidden)pause();};
  if(!document.hidden)void start();else setPaused(true);
  document.addEventListener('visibilitychange',hidden);window.addEventListener('pagehide',pause);
  return()=>{mounted.current=false;pause();document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',pause);};
 },[start]);
 function toggleMute(){const next=!muted;setMuted(next);if(voice.current)voice.current.muted=next;if(music.current)music.current.muted=next;try{sessionStorage.setItem(MUTE_KEY,String(next));}catch{}}
 function skipVoice(){voiceFinished.current=true;setFinished(true);voice.current?.pause();if(voice.current?.readyState)voice.current.currentTime=0;}
 function onVoiceEnd(){voiceFinished.current=true;setFinished(true);}
 const hasMedia=!!(voiceSrc||musicSrc);
 return <div className={styles.introAudio}>
  <div className={styles.mediaButtons}>
   {hasMedia&&<button type="button" onClick={toggleMute} aria-pressed={muted} aria-label={muted?'소리 켜기':'음소거'}>{muted?<FiVolumeX aria-hidden="true"/>:<FiVolume2 aria-hidden="true"/>}{muted?'소리 켜기':'음소거'}</button>}
   {voiceSrc&&!finished&&<button type="button" onClick={skipVoice}><FiSkipForward aria-hidden="true"/>인사말 건너뛰기</button>}
   {hasMedia&&(blocked||paused)&&<button type="button" onClick={()=>void start()}><FiPlay aria-hidden="true"/>{blocked?'소리와 함께 시작':'소리 다시 재생'}</button>}
   {!voiceSrc&&<span className={styles.pending}>교수님의 인사말을 준비하고 있어요</span>}
  </div>
  {error&&<p className={styles.audioError} role="status">{error}</p>}
  {voiceSrc&&<audio ref={voice} preload="none" onEnded={onVoiceEnd} onError={()=>{if(!voiceFinished.current){setError('인사말을 불러오지 못했어요.');setPaused(true);}}}/>}
  {musicSrc&&<audio ref={music} preload="none" loop onError={()=>{setError('음악을 불러오지 못했어요.');setPaused(true);}}/>}
 </div>;
}

