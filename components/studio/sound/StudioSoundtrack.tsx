'use client';
import {useEffect,useRef} from 'react';

/** 장면이 바뀔 때 잠깐 멈춘 것은 무시하고, 이만큼 멈춰 있어야 음악도 멈춘다. */
const PAUSE_GRACE_MS=700;
/**
 * 강의 중 배경음악. 강의가 재생되는 동안 교수의 곡을 낮은 음량으로 되풀이한다.
 * 장면이 바뀌어도 끊기지 않게 장면 플레이어 밖(StudioViewer)에 둔다. 음량·끄기는 재생 바의 배경음악 버튼이 정한다.
 */
export function StudioSoundtrack({src,playing,volume}:{src:string;playing:boolean;volume:number}){
 const audio=useRef<HTMLAudioElement>(null);
 useEffect(()=>{const element=audio.current;if(element)element.volume=Math.max(0,Math.min(1,volume));},[volume]);
 useEffect(()=>{
  const element=audio.current;if(!element)return;
  if(playing){void element.play().catch(()=>{ /* 누르기 전에는 브라우저가 소리를 막는다. 다음 재생 때 다시 튼다. */ });return;}
  const timer=setTimeout(()=>element.pause(),PAUSE_GRACE_MS);
  return()=>clearTimeout(timer);
 },[playing]);
 return <audio ref={audio} hidden src={src} loop preload="none" data-studio-music/>;
}
