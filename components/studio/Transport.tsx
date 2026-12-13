'use client';
import {useRef,useState} from 'react';
import {FiPlay,FiPause,FiType,FiMusic,FiVolumeX} from 'react-icons/fi';
import {formatTimelineTime,PLAYBACK_RATES} from '@/lib/learn/lessons/timeline';
import {STUDIO_MUSIC_MAX} from './sound/useStudioSound';
import styles from './player.module.css';
export type TransportMusic={on:boolean;volume:number;onToggle:()=>void;onVolume:(volume:number)=>void};
/** 지금 재생 위치가 속한 장면(눈금) 번호. chapters는 시작 시각 순서다. */
export function chapterAt(chapters:{time:number}[],time:number){let index=0;for(let i=0;i<chapters.length;i++)if(time>=chapters[i].time)index=i;return index;}
const pad=(n:number)=>String(n).padStart(2,'0');
/**
 * 재생 바: 재생 · 진행 막대(장면 눈금) · 시간 · 장면 "03 / 08" · 속도 · 자막 · 배경음악.
 * 막대에 손을 올리거나 끄는 동안 그 자리의 장면 제목이 막대 위에 뜬다(터치 포함).
 */
export function Transport({time,total,playing,rate,captions,onPlay,onPause,onSeek,onRate,onCaptions,audio,chapters,music,onScenes}:{time:number;total:number;playing:boolean;rate:number;captions:boolean;onPlay:()=>void;onPause:()=>void;onSeek:(time:number)=>void;onRate:(rate:number)=>void;onCaptions:()=>void;audio:boolean;chapters?:{time:number;title:string}[];music?:TransportMusic;onScenes?:()=>void}){
 const track=useRef<HTMLDivElement>(null),[peek,setPeek]=useState<{left:number;title:string}|null>(null),[volumeOpen,setVolumeOpen]=useState(false);
 const current=chapters?.length?chapterAt(chapters,time):0;
 const point=(clientX:number)=>{const box=track.current?.getBoundingClientRect();if(!box||!box.width||!chapters?.length||total<=0)return;const ratio=Math.max(0,Math.min(1,(clientX-box.left)/box.width)),index=chapterAt(chapters,ratio*total);setPeek({left:ratio*100,title:pad(index+1)+'　'+chapters[index].title});};
 const scene=chapters&&chapters.length>1?<>{pad(current+1)} / {pad(chapters.length)}</>:null;
 return <div className={styles.player} aria-label={audio?'음성 재생':'자막 모드'}>
 <button type="button" className={styles.play} title={playing?'일시정지':'재생'} aria-label={playing?'일시정지':'재생'} onClick={playing?onPause:onPlay}>{playing?<FiPause/>:<FiPlay/>}</button>
 <div ref={track} className={styles.track} onPointerMove={e=>point(e.clientX)} onPointerDown={e=>point(e.clientX)} onPointerLeave={()=>setPeek(null)} onPointerUp={e=>{if(e.pointerType!=='mouse')setPeek(null);}}><input className={styles.scrub} style={{['--progress' as string]:(total>0?Math.min(100,time/total*100):0)+'%'}} type="range" aria-label="재생 위치" aria-valuetext={formatTimelineTime(time)} min={0} max={total} step={10} value={time} onChange={e=>onSeek(Number(e.target.value))}/>{chapters?.slice(1).map(chapter=><span key={chapter.time} className={styles.chapter} style={{left:(chapter.time/total*100)+'%'}} title={chapter.title} aria-label={chapter.title}/>)}{peek&&<span className={styles.peek} style={{left:peek.left+'%'}} aria-hidden="true">{peek.title}</span>}</div>
 <span className={styles.time}>{formatTimelineTime(time)} / {formatTimelineTime(total)}</span>
 {scene&&(onScenes?<button type="button" className={styles.scene} aria-label={`장면 ${current+1} / ${chapters!.length}: ${chapters![current].title}. 목차 열기`} title={chapters![current].title} onClick={onScenes}>{scene}</button>:<span className={styles.scene} title={chapters![current].title} aria-label={`장면 ${current+1} / ${chapters!.length}`}>{scene}</span>)}
 <select className={styles.speed} aria-label="재생 속도" value={rate} onChange={e=>onRate(Number(e.target.value))}>{PLAYBACK_RATES.map(v=><option key={v} value={v}>{v}×</option>)}</select>
 <button type="button" className={styles.captions} title={captions?'자막 숨기기':'자막 표시'} aria-label="자막 켜기/끄기" aria-pressed={captions} onClick={onCaptions}><FiType aria-hidden="true"/></button>
 {music&&<span className={styles.music} data-open={volumeOpen} onPointerEnter={e=>{if(e.pointerType==='mouse')setVolumeOpen(true);}} onPointerLeave={()=>setVolumeOpen(false)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setVolumeOpen(false);}}>
  <button type="button" className={styles.captions} title={music.on?'배경음악 끄기':'배경음악 켜기'} aria-label="배경음악 켜기/끄기" aria-pressed={music.on} onClick={music.onToggle} onFocus={()=>setVolumeOpen(true)} onContextMenu={e=>{e.preventDefault();setVolumeOpen(open=>!open);}}>{music.on?<FiMusic aria-hidden="true"/>:<FiVolumeX aria-hidden="true"/>}</button>
  {volumeOpen&&<span className={styles.volume}><input type="range" aria-label="배경음악 음량" aria-valuetext={Math.round((music.on?music.volume:0)*100)+'%'} min={0} max={STUDIO_MUSIC_MAX} step={.01} value={music.on?music.volume:0} onChange={e=>music.onVolume(Number(e.target.value))}/><small>{Math.round((music.on?music.volume:0)*100)}%</small></span>}
 </span>}
 </div>;}
