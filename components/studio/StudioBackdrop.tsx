'use client';
import {useEffect,useRef,useState} from 'react';
import type {ProfessorBackground} from '@/lib/learn/professors/schema';
import styles from './studio.module.css';

/**
 * 교수 배경 층(스펙 6-1). 스튜디오의 가장 뒤(z-index:-1)에 한 장만 깐다.
 * 테마는 스튜디오 테마를, 방향은 화면 방향(orientation 미디어 쿼리)을 따른다 — 회전하면 브라우저가 그 한 장으로 바꿔 불러온다.
 * frame=16x9는 늘 가로 화면이므로 가로 이미지만 쓴다. 불러오지 못하면 층을 빼고 기존 배경으로 돌아간다.
 */
export function StudioBackdrop({background,theme,frame}:{background:ProfessorBackground;theme:'dark'|'light';frame:boolean}){
 const landscape=theme==='dark'?background.dark:background.light,portrait=theme==='dark'?background.portrait_dark:background.portrait_light;
 const key=`${landscape}|${frame?'':portrait}`,[failed,setFailed]=useState<string|null>(null),[loaded,setLoaded]=useState<string|null>(null),img=useRef<HTMLImageElement>(null);
 // 그림은 다 불러온 뒤에만 보인다(깨진 이미지 표시가 나오지 않게). 하이드레이션 전에 끝난 load·error는 이벤트가 오지 않으므로 한 번 더 본다.
 useEffect(()=>{const el=img.current;if(el?.complete)(el.naturalWidth>0?setLoaded:setFailed)(key);},[key]);
 if(failed===key)return null;
 return <div className={styles.backdrop} aria-hidden="true" data-studio-backdrop={theme} data-loaded={loaded===key}><picture>
  {!frame&&<source media="(orientation: portrait)" srcSet={portrait}/>}
  {/* eslint-disable-next-line @next/next/no-img-element -- 정적 배경 한 장: 화면 방향별 원본을 그대로 쓴다 */}
  <img ref={img} src={landscape} alt="" decoding="async" draggable={false} onLoad={()=>setLoaded(key)} onError={()=>setFailed(key)}/>
 </picture></div>;
}
