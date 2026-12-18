'use client';
import {useEffect,useRef} from 'react';

/** 장면이 바뀔 때 잠깐 멈춘 것은 무시하고, 이만큼 멈춰 있어야 음악도 멈춘다. */
const PAUSE_GRACE_MS=700;
/** 강의가 끝날 때의 마무리: 이만큼(초)에 걸쳐 살짝 키웠다가, 이만큼에 걸쳐 0까지 줄인다. */
export const OUTRO_SWELL=1.5,OUTRO_FADE=4,OUTRO_GAIN=1.8;
/** 마무리 중의 음량. 듣던 음량에서 1.8배까지 부드럽게 올라간 뒤 서서히 0으로 내려간다. */
export function outroVolume(elapsed:number,volume:number){
 const base=Math.max(0,Math.min(1,volume)),peak=Math.min(1,base*OUTRO_GAIN);
 if(elapsed<=0)return base;
 if(elapsed<OUTRO_SWELL){const t=elapsed/OUTRO_SWELL;return base+(peak-base)*t*t*(3-2*t);}
 const t=Math.min(1,(elapsed-OUTRO_SWELL)/OUTRO_FADE);
 return peak*(1-t)*(1-t);
}
/**
 * 강의 중 배경음악. 강의가 재생되는 동안 교수의 곡을 낮은 음량으로 되풀이한다.
 * 장면이 바뀌어도 끊기지 않게 장면 플레이어 밖(StudioViewer)에 둔다. 음량·끄기는 재생 바의 배경음악 버튼이 정한다.
 * 마지막 장면의 설명이 끝나면(ending) 뚝 끊지 않고 살짝 키웠다가 서서히 줄여 맺는다.
 */
export function StudioSoundtrack({src,playing,volume,ending=false}:{src:string;playing:boolean;volume:number;ending?:boolean}){
 const audio=useRef<HTMLAudioElement>(null);
 useEffect(()=>{const element=audio.current;if(element&&!ending)element.volume=Math.max(0,Math.min(1,volume));},[volume,ending]);
 useEffect(()=>{
  const element=audio.current;if(!element)return;
  if(playing){void element.play().catch(()=>{ /* 누르기 전에는 브라우저가 소리를 막는다. 다음 재생 때 다시 튼다. */ });return;}
  if(ending){
   if(element.paused)return;
   const begin=performance.now();let frame=0;
   const tick=()=>{const elapsed=(performance.now()-begin)/1000;element.volume=outroVolume(elapsed,volume);if(elapsed>=OUTRO_SWELL+OUTRO_FADE){element.pause();return;}frame=requestAnimationFrame(tick);};
   frame=requestAnimationFrame(tick);
   return()=>cancelAnimationFrame(frame);
  }
  const timer=setTimeout(()=>element.pause(),PAUSE_GRACE_MS);
  return()=>clearTimeout(timer);
  // 마무리 도중에 음량 막대를 움직여도 처음부터 다시 하지 않는다.
  // eslint-disable-next-line react-hooks/exhaustive-deps
 },[playing,ending]);
 return <audio ref={audio} hidden src={src} loop preload="none" data-studio-music/>;
}
