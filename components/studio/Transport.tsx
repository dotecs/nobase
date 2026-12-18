'use client';
import {useRef,useState} from 'react';
import {FiPlay,FiPause,FiMaximize,FiMinimize,FiMusic,FiVolume1,FiVolume2,FiVolumeX,FiChevronRight} from 'react-icons/fi';
import {MdClosedCaption,MdClosedCaptionDisabled} from 'react-icons/md';
import {formatTimelineTime,PLAYBACK_RATES} from '@/lib/learn/lessons/timeline';
import {STUDIO_MUSIC_MAX} from './sound/useStudioSound';
import styles from './player.module.css';
export type TransportMusic={on:boolean;volume:number;onToggle:()=>void;onVolume:(volume:number)=>void};
/** 설명 음성: level은 지금 나는 크기(0~1, 음소거면 0) */
export type TransportVoice={muted:boolean;level:number;onToggle:()=>void;onVolume:(volume:number)=>void};
/** 아이콘 버튼 + 손을 올리면 버튼 위로 뜨는 세로 음량 막대(옆 버튼을 밀지 않는다). 음성과 배경음악이 같이 쓴다. */
function VolumeControl({kind,label,toggleLabel,on,value,max,icon,onToggle,onVolume}:{kind:string;label:string;toggleLabel:string;on:boolean;value:number;max:number;icon:React.ReactNode;onToggle:()=>void;onVolume:(volume:number)=>void}){
 const [open,setOpen]=useState(false);
 return <span className={styles.music} data-volume={kind} data-open={open} onPointerEnter={e=>{if(e.pointerType==='mouse')setOpen(true);}} onPointerLeave={e=>{if(e.pointerType==='mouse')setOpen(false);}} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setOpen(false);}}>
  <button type="button" className={styles.icon} title={toggleLabel} aria-label={label+' 켜기/끄기'} aria-pressed={on} onClick={onToggle} onFocus={()=>setOpen(true)}>{icon}</button>
  {open&&<span className={styles.volume}><span className={styles.volumeBox}><input type="range" aria-orientation="vertical" /* 끄는 동안 손이 막대 밖으로 나가도 닫히지 않게 붙잡는다. */ onPointerDown={e=>e.currentTarget.setPointerCapture(e.pointerId)} aria-label={label+' 음량'} aria-valuetext={Math.round(value/max*100)+'%'} min={0} max={max} step={.01} value={value} style={{['--progress' as string]:(value/max*100)+'%'}} onChange={e=>onVolume(Number(e.target.value))}/></span></span>}
 </span>;
}
/** 지금 재생 위치가 속한 장면(눈금) 번호. chapters는 시작 시각 순서다. */
export function chapterAt(chapters:{time:number}[],time:number){let index=0;for(let i=0;i<chapters.length;i++)if(time>=chapters[i].time)index=i;return index;}
const pad=(n:number)=>String(n).padStart(2,'0');
/**
 * 재생 바(영상 플레이어의 익숙한 배치).
 *   위: 전체 폭 진행 막대 — 장면마다 끊어 보이고, 손을 올리거나 끄는 동안 그 자리의 장면 제목이 뜬다.
 *   아래 왼쪽: 재생 · 설명 음성 · 배경음악(둘 다 올리면 음량 막대가 버튼 위로 뜬다) · 시간 · 지금 장면("03 / 08 장면 제목 ›")
 *   아래 오른쪽: 속도 · 자막 · 전체 화면
 * 왼쪽·오른쪽 묶음 사이에는 강의 화면이 이어 듣기 같은 버튼을 끼워 넣는다(LessonNavigation).
 */
export function Transport({time,total,playing,rate,captions,onPlay,onPause,onSeek,onRate,onCaptions,audio,chapters,music,voice,fullscreen,onScenes}:{time:number;total:number;playing:boolean;rate:number;captions:boolean;onPlay:()=>void;onPause:()=>void;onSeek:(time:number)=>void;onRate:(rate:number)=>void;onCaptions:()=>void;audio:boolean;chapters?:{time:number;title:string}[];music?:TransportMusic;voice?:TransportVoice;/** 전체 화면(집중 모드) 여닫기 */fullscreen?:{on:boolean;onToggle:()=>void};onScenes?:()=>void}){
 const track=useRef<HTMLDivElement>(null),[peek,setPeek]=useState<{left:number;title:string}|null>(null);
 const current=chapters?.length?chapterAt(chapters,time):0;
 const point=(clientX:number)=>{const box=track.current?.getBoundingClientRect();if(!box||!box.width||!chapters?.length||total<=0)return;const ratio=Math.max(0,Math.min(1,(clientX-box.left)/box.width)),index=chapterAt(chapters,ratio*total);setPeek({left:ratio*100,title:pad(index+1)+'　'+chapters[index].title});};
 const many=!!chapters&&chapters.length>1,sceneBody=many?<><b>{pad(current+1)} / {pad(chapters!.length)}</b><span>{chapters![current].title}</span></>:null;
 return <div className={styles.player} aria-label={audio?'음성 재생':'자막 모드'}>
 <div ref={track} className={styles.track} onPointerMove={e=>point(e.clientX)} onPointerDown={e=>point(e.clientX)} onPointerLeave={()=>setPeek(null)} onPointerUp={e=>{if(e.pointerType!=='mouse')setPeek(null);}}><input className={styles.scrub} style={{['--progress' as string]:(total>0?Math.min(100,time/total*100):0)+'%'}} type="range" aria-label="재생 위치" aria-valuetext={formatTimelineTime(time)} min={0} max={total} step={10} value={time} onChange={e=>onSeek(Number(e.target.value))}/>{chapters?.slice(1).map(chapter=><span key={chapter.time} className={styles.chapter} style={{left:(chapter.time/total*100)+'%'}} title={chapter.title} aria-label={chapter.title}/>)}{peek&&<span className={styles.peek} style={{left:peek.left+'%'}} aria-hidden="true">{peek.title}</span>}</div>
 <div className={styles.left}>
  <button type="button" className={styles.play} title={playing?'일시정지':'재생'} aria-label={playing?'일시정지':'재생'} onClick={playing?onPause:onPlay}>{playing?<FiPause/>:<FiPlay/>}</button>
  {voice&&<VolumeControl kind="voice" label="설명 음성" toggleLabel={voice.muted?'설명 음성 켜기':'설명 음성 끄기'} on={!voice.muted} value={voice.level} max={1} icon={voice.level===0?<FiVolumeX aria-hidden="true"/>:voice.level<.5?<FiVolume1 aria-hidden="true"/>:<FiVolume2 aria-hidden="true"/>} onToggle={voice.onToggle} onVolume={voice.onVolume}/>}
  {music&&<VolumeControl kind="music" label="배경음악" toggleLabel={music.on?'배경음악 끄기':'배경음악 켜기'} on={music.on} value={music.on?music.volume:0} max={STUDIO_MUSIC_MAX} icon={<FiMusic aria-hidden="true"/>} onToggle={music.onToggle} onVolume={music.onVolume}/>}
  <span className={styles.time}>{formatTimelineTime(time)} / {formatTimelineTime(total)}</span>
  {many&&(onScenes?<button type="button" className={styles.scene} data-contents-toggle aria-label={`장면 ${current+1} / ${chapters!.length}: ${chapters![current].title}. 목차 열기`} title={chapters![current].title} onClick={onScenes}>{sceneBody}<FiChevronRight aria-hidden="true"/></button>:<span className={styles.scene} title={chapters![current].title} aria-label={`장면 ${current+1} / ${chapters!.length}: ${chapters![current].title}`}>{sceneBody}</span>)}
 </div>
 <div className={styles.right}>
  <select className={styles.speed} aria-label="재생 속도" title="재생 속도" value={rate} onChange={e=>onRate(Number(e.target.value))}>{PLAYBACK_RATES.map(v=><option key={v} value={v}>{v}×</option>)}</select>
  <button type="button" className={styles.icon} data-cc title={captions?'자막 숨기기':'자막 표시'} aria-label="자막 켜기/끄기" aria-pressed={captions} onClick={onCaptions}>{captions?<MdClosedCaption aria-hidden="true"/>:<MdClosedCaptionDisabled aria-hidden="true"/>}</button>
  {fullscreen&&<button type="button" className={styles.icon} data-fullscreen title={fullscreen.on?'전체 화면 끝내기':'전체 화면'} aria-label="전체 화면" aria-pressed={fullscreen.on} onClick={fullscreen.onToggle}>{fullscreen.on?<FiMinimize aria-hidden="true"/>:<FiMaximize aria-hidden="true"/>}</button>}
 </div>
 </div>;}
