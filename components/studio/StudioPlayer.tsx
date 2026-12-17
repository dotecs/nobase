'use client';
import {spaceTogglesPlayback} from '@/lib/learn/lessons/playback-keys';
import {VoiceNotice} from './VoiceNotice';
import {sceneNeedsContinue} from '@/lib/learn/lessons/lesson-clock';
import { useCallback,useEffect,useMemo,useRef,useState,type ReactNode } from 'react';
import type {Alignment} from '@/lib/learn/lessons/alignment';
import type { Scene } from '@/lib/learn/lessons/schema';
import type { LessonEvent } from '@/lib/learn/lessons/types';
import type { StageState } from '@/lib/learn/lessons/stage-state';
import { stageStateAt } from '@/lib/learn/lessons/stage-state-at';
import { buildTimeline,PLAYBACK_RATES,timelinePosition } from '@/lib/learn/lessons/timeline';
import {Caption} from './Caption';
import {shouldReplaceAudioSource} from '@/lib/learn/lessons/audio-source';
import {openLessonContents} from './LessonContents';
import {Transport,type TransportMusic,type TransportVoice} from './Transport';
const EMPTY_URLS:Record<string,string>={},EMPTY_DURATIONS:Record<string,number|null>={};
export type Playback={state:StageState;time:number;sentenceStart:number;playing:boolean;ended:boolean;bar:ReactNode;caption:ReactNode;pause:()=>void;play:()=>void;seek:(time:number)=>void;/** 설명 음성을 못 불러왔을 때의 안내(정상이면 null) */voiceNotice:ReactNode};
/** 같은 문장의 음성 주소를 다시 받기까지 두는 간격. 주소는 10분이면 끝나므로 한 번만 받으면 오래 켜 둔 화면에서 소리가 끊긴다. */
const AUDIO_REFRESH_GAP_MS=30_000;
/** 지금 초점을 Tab으로 옮겼는지. 플레이어는 장면마다 새로 만들어지므로 밖에 둔다. */
let tabbed=false;
type Props={initialTime?:number;seekRequest?:{serial:number;local:number;autoplay:boolean};autoplayDelay?:number;onProgress?:(time:number,playing:boolean)=>void;onKnownDuration?:(id:string,ms:number)=>void;transport?:{time:number;total:number;chapters:{time:number;title:string}[];onSeek:(time:number,playing:boolean)=>void};autoplay?:boolean;/** 재생 바의 배경음악 버튼(곡이 있는 강의만) */music?:TransportMusic;/** 설명 음성 음량(없으면 100%) */voice?:TransportVoice;/** 전체 화면 여닫기 */fullscreen?:{on:boolean;onToggle:()=>void};referenceLessonId?:string;showCaptions?:boolean;onToggleCaptions?:()=>void;alignments?:Record<string,Alignment|null>;scene:Scene;audioUrls?:Record<string,string>;durations?:Record<string,number|null>;worked?:boolean;isLastScene?:boolean;onSceneEnd?:()=>void;onPrevious?:()=>void;onNext?:()=>void;onResume?:()=>void;onSeek?:()=>void;refreshAudio?:()=>Promise<Record<string,string>>;onDuration?:(sentenceId:string,ms:number)=>Promise<unknown>;onEvent?:(event:LessonEvent)=>void;children:(playback:Playback)=>ReactNode};
/** Mount with key={scene.id}. One clock drives media, captions and deterministic stage state. */
export default function StudioPlayer({initialTime=0,seekRequest,autoplayDelay=0,onProgress,onKnownDuration,transport,autoplay=false,music,voice,fullscreen,referenceLessonId,scene,alignments,showCaptions,onToggleCaptions,audioUrls=EMPTY_URLS,durations=EMPTY_DURATIONS,worked,isLastScene=false,onSceneEnd,onPrevious,onNext,onResume,onSeek,onDuration,onEvent,refreshAudio,children}:Props){
 const [sources,setSources]=useState(audioUrls),refreshed=useRef(new Map<string,number>()),mounted=useRef(true),[voiceLost,setVoiceLost]=useState<'failed'|'loading'|null>(null);
 useEffect(()=>setSources(audioUrls),[audioUrls]);
 const [known,setKnown]=useState(durations),timeline=useMemo(()=>buildTimeline(scene,known),[scene,known]);
 const audio=useRef<HTMLAudioElement>(null),clock=useRef({time:initialTime,playing:false,rate:1,failed:false});
 const [playing,setPlaying]=useState(false),[rate,setRate]=useState(1),[localCaptions,setLocalCaptions]=useState(true);
 const initial=useMemo(()=>stageStateAt(scene,initialTime,timeline.starts,{alignments,durations:known}),[scene,timeline,alignments,known,initialTime]);
 const [snapshot,setSnapshot]=useState({time:initialTime,state:initial});
 const last=useRef({time:initialTime,json:JSON.stringify(initial),state:initial});
 const handlers=useRef({onPrevious,onNext,onResume,onSeek,onDuration,onEvent,isLastScene,refreshAudio,onSceneEnd,onProgress,onKnownDuration});handlers.current={onPrevious,onNext,onResume,onSeek,onDuration,onEvent,isLastScene,refreshAudio,onSceneEnd,onProgress,onKnownDuration};
 const opened=useRef(false),complete=useRef(false),reported=useRef(''),visit=useRef({id:'',started:0});
 const emit=useCallback((event:LessonEvent)=>{if(!visit.current.id)visit.current={id:crypto.randomUUID(),started:performance.now()};handlers.current.onEvent?.({...event,payload:{...event.payload,visit_id:visit.current.id,elapsed_ms:Math.round(performance.now()-visit.current.started)}});},[]);
 const commit=useCallback((value:number,force=false)=>{const time=Math.max(0,Math.min(timeline.totalMs,value));clock.current.time=time;const next=stageStateAt(scene,time,timeline.starts,{alignments,durations:known}),json=JSON.stringify(next),changed=json!==last.current.json;
  if(force||changed||Math.floor(time/80)!==Math.floor(last.current.time/80)){const state=changed?next:last.current.state;last.current={time,json,state};setSnapshot({time,state});}
 },[scene,timeline,alignments,known]);
 const pause=useCallback(()=>{clock.current.playing=false;setPlaying(false);audio.current?.pause();},[]);
 const seek=useCallback((value:number)=>{handlers.current.onSeek?.();commit(value,true);const position=timelinePosition(timeline,clock.current.time),element=audio.current;if(element?.dataset.sentence===timeline.entries[position.index].sentence.id){try{element.currentTime=position.localMs/1000;}catch{ /* Metadata may not be loaded yet. */ }}if(position.ended)pause();},[commit,timeline,pause]);
 const play=useCallback(()=>{handlers.current.onResume?.();if(clock.current.time>=timeline.totalMs){complete.current=false;commit(0,true);}clock.current.playing=true;setPlaying(true);const element=audio.current;if(element?.dataset.source)void element.play().catch(error=>{if(error?.name!=='AbortError'&&clock.current.playing)clock.current.failed=true;});},[timeline,commit]);
 const applyRate=useCallback((value:number)=>{if(!(PLAYBACK_RATES as readonly number[]).includes(value))return;clock.current.rate=value;setRate(value);if(audio.current)audio.current.playbackRate=value;commit(clock.current.time,true);},[commit]);
 const changeRate=useCallback((value:number)=>{applyRate(value);try{window.localStorage.setItem('studio.rate',String(value));}catch{ /* The setting still works for this scene. */ }},[applyRate]);
 useEffect(()=>{try{const saved=Number(window.localStorage.getItem('studio.rate'));if(saved&&saved!==clock.current.rate)applyRate(saved);}catch{ /* Storage can be unavailable. */ }},[applyRate]);
 useEffect(()=>{handlers.current.onProgress?.(snapshot.time,playing);},[snapshot.time,playing]);
 const position=timelinePosition(timeline,snapshot.time),entry=timeline.entries[position.index],src=sources[entry.sentence.id];
 useEffect(()=>{if(!opened.current){opened.current=true;emit({type:'scene',payload:{scene_id:scene.id}});}},[scene.id,emit]);
 useEffect(()=>{if(playing&&reported.current!==entry.sentence.id){reported.current=entry.sentence.id;emit({type:'sentence',payload:{scene_id:scene.id,sentence_id:entry.sentence.id}});}},[playing,entry.sentence.id,scene.id,emit]);
 useEffect(()=>{const element=audio.current;if(!element)return;const pos=timelinePosition(timeline,clock.current.time),sentence=timeline.entries[pos.index].sentence,url=sources[sentence.id];
  if(shouldReplaceAudioSource({currentSentence:element.dataset.sentence,nextSentence:sentence.id,currentUrl:element.dataset.source,nextUrl:url,playing:clock.current.playing,failed:clock.current.failed})){element.pause();clock.current.failed=false;element.dataset.sentence=sentence.id;element.dataset.source=url??'';if(url)element.src=url;else element.removeAttribute('src');element.load();}
  element.playbackRate=rate;if(url){try{if(Math.abs(element.currentTime-pos.localMs/1000)>.08)element.currentTime=pos.localMs/1000;}catch{}if(playing)void element.play().catch(error=>{if(error?.name!=='AbortError'&&clock.current.playing&&element.dataset.sentence===sentence.id)clock.current.failed=true;});else element.pause();}
 },[position.index,playing,rate,timeline,sources]);
 useEffect(()=>{let frame=0,previous=performance.now();const tick=(now:number)=>{const elapsed=now-previous;previous=now;if(clock.current.playing){const pos=timelinePosition(timeline,clock.current.time),active=timeline.entries[pos.index],element=audio.current,url=sources[active.sentence.id];let time=clock.current.time;
   if(url&&!clock.current.failed){if(element?.dataset.sentence===active.sentence.id){if(element.ended)time=active.endMs;else if(element.readyState>=2&&!element.paused)time=active.startMs+element.currentTime*1000;}}
   else time+=Math.min(elapsed,250)*clock.current.rate;
   commit(time);if(time>=timeline.totalMs){pause();commit(timeline.totalMs,true);if(!complete.current){complete.current=true;handlers.current.onSceneEnd?.();if(handlers.current.isLastScene)emit({type:'complete',payload:{scene_id:scene.id,duration_ms:timeline.totalMs}});}}
  }frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);},[scene,timeline,sources,commit,pause,emit]);
 useEffect(()=>{mounted.current=true;const element=audio.current;return()=>{mounted.current=false;element?.pause();};},[]);
 useEffect(()=>{const pointer=()=>{tabbed=false;},tab=(event:KeyboardEvent)=>{if(event.key==='Tab')tabbed=true;};document.addEventListener('pointerdown',pointer,true);document.addEventListener('keydown',tab,true);return()=>{document.removeEventListener('pointerdown',pointer,true);document.removeEventListener('keydown',tab,true);};},[]);
 useEffect(()=>{const key=(event:KeyboardEvent)=>{const target=event.target as HTMLElement,space=event.code==='Space';if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||(space?!spaceTogglesPlayback(target,tabbed):target.closest('input,textarea,select,dialog,[role="dialog"],[contenteditable="true"]')))return;let handled=true;if(space){/* 마우스로 누른 버튼에 남은 초점을 놓아, 그 버튼까지 함께 눌리지 않게 한다. */if(target!==document.body)target.blur();if(!event.repeat){if(clock.current.playing)pause();/* 답을 기다리는 장면에서는 무대를 누를 때와 같이 처음부터 다시 틀지 않는다. */else if(clock.current.time<timeline.totalMs||!sceneNeedsContinue(scene))play();}}else if(event.key==='ArrowLeft'){pause();handlers.current.onPrevious?.();}else if(event.key==='ArrowRight'){pause();handlers.current.onNext?.();}else if(event.key==='ArrowUp'||event.key==='ArrowDown'){const index=(PLAYBACK_RATES as readonly number[]).indexOf(clock.current.rate);changeRate(PLAYBACK_RATES[Math.max(0,Math.min(PLAYBACK_RATES.length-1,index+(event.key==='ArrowUp'?1:-1)))]);}else handled=false;if(handled)event.preventDefault();};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key);},[pause,play,changeRate,timeline,scene]);
 /* 새 주소를 받지 못하면 자막만 조용히 흘러가지 않게 화면에 알린다. */
 const reloadVoice=async(id:string)=>{refreshed.current.set(id,Date.now());let next:Record<string,string>={};try{next=await handlers.current.refreshAudio?.()??{};}catch{ /* 아래에서 알린다. */ }if(!mounted.current)return;if(next[id])setSources(old=>({...old,...next}));else setVoiceLost('failed');};
 const audioError=()=>{clock.current.failed=true;const id=audio.current?.dataset.sentence;if(!id)return;if(Date.now()-(refreshed.current.get(id)??-Infinity)<AUDIO_REFRESH_GAP_MS){setVoiceLost('failed');return;}void reloadVoice(id);};
 const retryVoice=()=>{const id=audio.current?.dataset.sentence;if(!id)return;clock.current.failed=true;setVoiceLost('loading');void reloadVoice(id);};
 const voiceNotice=voiceLost?<VoiceNotice loading={voiceLost==='loading'} onRetry={retryVoice}/>:null;
 const metadata=()=>{setVoiceLost(null);const element=audio.current,id=element?.dataset.sentence;if(!element||!id||!Number.isFinite(element.duration)||element.duration<=0)return;const ms=Math.round(element.duration*1000),cursor=timelinePosition(timeline,clock.current.time);if(timeline.entries[cursor.index].sentence.id===id){try{element.currentTime=Math.min(cursor.localMs,ms)/1000;}catch{}}if(known[id])return;const next={...known,[id]:ms},nextTimeline=buildTimeline(scene,next);clock.current.time=nextTimeline.entries[cursor.index].startMs+Math.min(cursor.localMs,nextTimeline.entries[cursor.index].durationMs);setKnown(next);handlers.current.onKnownDuration?.(id,ms);void handlers.current.onDuration?.(id,ms).catch(()=>{});};
 useEffect(()=>{commit(clock.current.time,true);},[commit]);
 /** 사용자가 장면을 넘겼을 때(다음·이전 내용) 새 장면을 바로 재생한다. 첫 진입은 자동 재생하지 않는다. */
 const autoplayPending=useRef(autoplay);useEffect(()=>{if(!autoplayPending.current)return;const timer=setTimeout(()=>{autoplayPending.current=false;play();},autoplayDelay);return()=>clearTimeout(timer);},[play,autoplayDelay]);
 const requestSeen=useRef(seekRequest?.serial);useEffect(()=>{if(!seekRequest||requestSeen.current===seekRequest.serial)return;requestSeen.current=seekRequest.serial;complete.current=false;seek(seekRequest.local);if(seekRequest.autoplay)play();else pause();},[seekRequest,seek,play,pause]);
 const voiceLevel=voice?.level??1;
 useEffect(()=>{if(audio.current)audio.current.volume=Math.max(0,Math.min(1,voiceLevel));},[voiceLevel]);
 const visible=showCaptions??localCaptions;const bar=<Transport onScenes={transport?.chapters&&transport.chapters.length>1?openLessonContents:undefined} chapters={transport?.chapters} time={transport?.time??snapshot.time} total={transport?.total??timeline.totalMs} playing={playing} rate={rate} captions={visible} onPlay={play} onPause={pause} onSeek={transport?(time)=>{const wasPlaying=clock.current.playing;pause();transport.onSeek(time,wasPlaying);}:seek} onRate={changeRate} onCaptions={()=>{setLocalCaptions(!visible);onToggleCaptions?.();}} audio={!!src} music={music} voice={src?voice:undefined} fullscreen={fullscreen}/>;
 const caption=visible||referenceLessonId?<Caption referenceLessonId={referenceLessonId} showText={visible} sentence={entry.sentence} alignment={alignments?.[entry.sentence.id]} time={position.localMs} duration={entry.durationMs} worked={worked}/>:null;
 return <>{children({state:snapshot.state,time:snapshot.time,sentenceStart:entry.startMs,playing,ended:position.ended,bar,caption,pause,play,seek,voiceNotice})}<audio hidden ref={audio} preload="metadata" onLoadedMetadata={metadata} onError={audioError} onEnded={()=>{const id=audio.current?.dataset.sentence,finished=timeline.entries.find(e=>e.sentence.id===id);if(finished)commit(finished.endMs,true);}}/></>;
}
