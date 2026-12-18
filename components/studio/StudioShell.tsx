'use client';
import {StageLayoutContext} from './StageLayout';
import { useCallback,useEffect,useRef,useState,type ReactNode } from 'react';
import { FiShield,FiSettings,FiSidebar,FiX,FiVideo } from 'react-icons/fi';
import { StudioSettings,type SettingsMusic } from './StudioSettings';
import Image from 'next/image';
import type { Scene } from '@/lib/learn/lessons/schema';
import styles from './studio.module.css';
import {itemsOf} from '@/lib/learn/lessons/items';
import {paperStage} from '@/lib/learn/lessons/stage-targets';
import {StageFit} from './stages/StageFit';
import {stageClickToggles} from '@/lib/learn/lessons/playback-keys';
import {StudioBackdrop} from './StudioBackdrop';
import type {ProfessorBackground} from '@/lib/learn/professors/schema';
import type {CaptionTint} from '@/lib/learn/professors/assets';
/** 재생 도구는 마우스를 쓰는 화면에서만 숨는다(재생 영역 안에서 움직일 때만 나타난다). 손가락 화면에서는 늘 보인다. */
export function shouldAutoHideTransport(_focused:boolean,coarse:boolean){return !coarse;}
/** 마우스가 멈춘 뒤 재생 도구가 사라지기까지(ms) */
export const TRANSPORT_IDLE_MS=2500;
/** 무대를 누르면 먼저 닫히는 것들(강의 목차·수강 지도·강의 검색) */
const OPEN_MENU='[data-contents-trigger][aria-expanded="true"],[aria-haspopup="dialog"][aria-expanded="true"],[role="combobox"][aria-expanded="true"]';
type Props={/** 무대를 눌렀을 때 재생/일시정지 */onStageToggle?:()=>void;/** 원본 동영상 강의 열기(있을 때만 버튼 표시) */onOpenVideo?:()=>void;lessonTitle?:string;/** 강의를 맡은 교수의 초상(제목 줄 왼쪽의 둥근 그림) */avatar?:string;/** 맨 위 바에 넣을 것(다른 강의로 옮겨 가는 자리) */topNav?:ReactNode;/** 자막을 켜 두었는지. 끄면 자막 자리를 무대에 돌려준다 */captionsOn?:boolean;/** 머리글 기본값("과목 · 교수 이름"). 장면 headline.eyebrow가 있으면 그것이 우선 */eyebrow?:string;contents?:ReactNode;transition?:"out"|"in"|null;adminMode?:boolean;onAdminModeChange?:()=>void;reference?:ReactNode;sidebar?:ReactNode|((onNavigate:()=>void)=>ReactNode);scene:Scene;stage:ReactNode;controls?:ReactNode;player?:ReactNode;caption?:ReactNode;navigation?:ReactNode;theme?:'dark'|'light';onThemeChange?:(theme:'dark'|'light')=>void;/** 배경음악 설정(곡이 있는 강의에서만). 강의 환경 설정 창에 나온다. */music?:SettingsMusic;overlay?:ReactNode;frame?:boolean;chrome?:boolean;focusMode?:boolean;onFocusChange?:(value:boolean)=>void;/** 강의를 맡은 교수의 배경(없으면 기존 배경) */background?:ProfessorBackground;/** 자막 유리에 입히는 교수 배경의 색조 */captionTint?:CaptionTint};
export default function StudioShell({onStageToggle,onOpenVideo,lessonTitle,eyebrow,avatar,topNav,captionsOn,contents,transition,adminMode,onAdminModeChange,reference,sidebar,scene,stage,controls,player,caption,navigation,theme,onThemeChange,music,overlay,frame=false,chrome=true,focusMode,onFocusChange,background,captionTint}:Props){
 const stageRef=useRef<HTMLDivElement>(null),[portrait,setPortrait]=useState(false);
 useEffect(()=>{const el=stageRef.current;if(!el)return;const observer=new ResizeObserver(([entry])=>setPortrait(entry.contentRect.width<640));observer.observe(el);return()=>observer.disconnect();},[]);
 const [drawerOpen,setDrawerOpen]=useState(false),drawer=useRef<HTMLDialogElement>(null),drawerButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const el=drawer.current;if(!el)return;if(drawerOpen&&!el.open)el.showModal();if(!drawerOpen&&el.open){el.close();drawerButton.current?.focus();}},[drawerOpen]);
 const playerRef=useRef<HTMLDivElement>(null),[playerHeight,setPlayerHeight]=useState(56);
 useEffect(()=>{const element=playerRef.current;if(!element)return;const measure=()=>setPlayerHeight(element.offsetHeight);const observer=new ResizeObserver(measure);observer.observe(element);measure();return()=>observer.disconnect();},[]);
 const captionRef=useRef<HTMLDivElement>(null),[captionHeight,setCaptionHeight]=useState(0);
 useEffect(()=>{const el=captionRef.current;if(!el)return;const measure=()=>setCaptionHeight(h=>Math.max(h,el.offsetHeight));const observer=new ResizeObserver(measure);observer.observe(el);measure();return()=>observer.disconnect();},[]);
 const root=useRef<HTMLElement>(null),[localFocused,setLocalFocused]=useState(false),[localTheme,setLocalTheme]=useState<'dark'|'light'>(theme??'light');
 const focused=focusMode??localFocused;
 const [transportVisible,setTransportVisible]=useState(true),idle=useRef<ReturnType<typeof setTimeout>|null>(null);
 const overControls=useRef(false),autoHide=()=>shouldAutoHideTransport(focused,window.matchMedia('(pointer: coarse)').matches);
 const activity=useCallback(()=>{setTransportVisible(true);if(idle.current)clearTimeout(idle.current);if(shouldAutoHideTransport(focused,window.matchMedia('(pointer: coarse)').matches)&&!overControls.current)idle.current=setTimeout(()=>setTransportVisible(false),TRANSPORT_IDLE_MS);},[focused]);
 /* 재생 도구는 재생 영역(무대와 그 위의 재생 바) 안에서 마우스가 움직일 때만 나타나고, 영역을 벗어나면 바로 사라진다. */
 const inPlayer=(target:EventTarget|null)=>target instanceof Element&&!!target.closest('[data-player-area]');
 const pointerActivity=(event:React.PointerEvent)=>{if(event.pointerType!=='mouse'||inPlayer(event.target))activity();};
 const leavePlayer=(event:React.PointerEvent)=>{if(event.pointerType!=='mouse'||inPlayer(event.relatedTarget)||!autoHide())return;if(idle.current)clearTimeout(idle.current);setTransportVisible(false);};
 useEffect(()=>{const pointer=window.matchMedia('(pointer: coarse)');activity();pointer.addEventListener('change',activity);return()=>{pointer.removeEventListener('change',activity);if(idle.current)clearTimeout(idle.current);};},[activity]);
 /* 무대를 한 번 누르면 재생/일시정지. 글자를 끌어 고르거나, 열린 목차·수강 지도를 닫으려고 누른 것은 세지 않는다. */
 const press=useRef({x:0,y:0,menu:false});
 const stagePress=(event:React.PointerEvent)=>{press.current={x:event.clientX,y:event.clientY,menu:!!root.current?.querySelector(OPEN_MENU)};};
 const stageClick=(event:React.MouseEvent)=>{const start=press.current;if(!start.menu&&stageClickToggles(event.target as Element,Math.hypot(event.clientX-start.x,event.clientY-start.y)))onStageToggle?.();};
 useEffect(()=>{const key=(event:KeyboardEvent)=>{if(event.code==='Space')activity();};document.addEventListener('keydown',key);return()=>document.removeEventListener('keydown',key);},[activity]);
 const setFocused=useCallback((value:boolean)=>{setLocalFocused(value);onFocusChange?.(value);},[onFocusChange]);
 const resolvedTheme=theme??localTheme;
 const [settingsOpen,setSettingsOpen]=useState(false);
 const changeTheme=(next:'dark'|'light')=>{setLocalTheme(next);onThemeChange?.(next);};
 useEffect(()=>{const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'&&!event.defaultPrevented&&!(event.target as HTMLElement).closest('dialog[open],[role="dialog"]')){setFocused(false);if(document.fullscreenElement===document.documentElement)void document.exitFullscreen().catch(()=>{});}};const change=()=>{if(!document.fullscreenElement)setFocused(false);};document.addEventListener('keydown',escape);document.addEventListener('fullscreenchange',change);return()=>{document.removeEventListener('keydown',escape);document.removeEventListener('fullscreenchange',change);};},[setFocused]);
 const sidebarContent=typeof sidebar==='function'?sidebar(()=>setDrawerOpen(false)):sidebar;
 const headline=scene.headline,eyebrowText=headline?.eyebrow??eyebrow,title=(lessonTitle??headline?.title??scene.title).replace(/\n/g,' ');
 return <main ref={root} style={{['--studio-player-height' as string]:playerHeight+'px',['--studio-caption-height' as string]:captionHeight+'px',...(captionTint?{['--studio-caption-tint' as string]:captionTint[resolvedTheme]}:{})}} onPointerMove={pointerActivity} onPointerDown={pointerActivity} onKeyDown={activity} className={styles.studio} data-studio data-theme={resolvedTheme} data-continuous={!!contents} data-slider={scene.stage.type==='slider'&&scene.stage.param.control==='slider'} data-has-player={!!player} data-captions={captionsOn??!!caption} data-stage-type={scene.stage.type} data-caption-quiet={(!!captionsOn&&!caption)||undefined} data-focus={focused} data-transport-visible={transportVisible} data-frame={frame} data-chrome={chrome} data-layout={scene.layout??(['steps','chain'].includes(scene.stage.type)?'split':'stage-right')} aria-label="러닝 스튜디오">
  <div className={styles.siteBar}>{topNav}</div>
  <header className={styles.topbar}><div className={styles.topLeft}><button ref={drawerButton} className={`${styles.focusButton} ${styles.courseButton}`} onClick={()=>setDrawerOpen(true)} aria-haspopup="dialog" aria-label="과정" title="추천 강의와 전체 과정"><FiSidebar aria-hidden="true"/></button></div><div className={styles.topTitle} data-scene-title="top" data-accent-bar={headline?.accent_bar}>{avatar&&<Image className={styles.hostAvatar} src={avatar} alt="" width={44} height={44}/>}{(eyebrow??eyebrowText)&&<p className={styles.eyebrow}>{eyebrow??eyebrowText}</p>}<h1 title={title}>{title}</h1>{!focused&&contents}</div><div className={styles.topActions}>{onOpenVideo&&<button type="button" className={`${styles.focusButton} ${styles.videoButton}`} title="동영상 강의" onClick={onOpenVideo}><FiVideo aria-hidden="true"/><span>동영상 강의</span></button>}{onAdminModeChange&&<button type="button" className={`${styles.focusButton} ${styles.iconButton}`} aria-label="관리자 모드" aria-pressed={adminMode} title={adminMode?'관리자 모드 켜짐':'관리자 모드 꺼짐'} onClick={onAdminModeChange}><FiShield aria-hidden="true"/></button>}<button type="button" className={`${styles.focusButton} ${styles.iconButton}`} title="강의 환경 설정" aria-label="강의 환경 설정" aria-haspopup="dialog" data-studio-settings-open onClick={()=>setSettingsOpen(true)}><FiSettings aria-hidden="true"/></button></div></header>
  <div className={styles.content}>
   <div className={styles.panel}>{sidebarContent}</div>
   <div className={styles.stageColumn} data-player-area onPointerLeave={leavePlayer}>{background&&<StudioBackdrop background={background} theme={resolvedTheme} frame={frame}/>}<div className={styles.overlayTitle} data-scene-title="overlay" data-accent-bar={headline?.accent_bar}>{eyebrowText&&<p className={styles.eyebrow}>{eyebrowText}</p>}<h2 title={title}>{title}</h2>{focused&&chrome&&contents}</div><div className={styles.stageTools}>{reference}{controls&&<div className={styles.parameterSlot}>{controls}</div>}</div><div ref={stageRef} className={styles.stage} onPointerDownCapture={stagePress} onClick={stageClick} data-transition={transition??undefined} data-layout={portrait?'portrait':'landscape'}><StageLayoutContext.Provider value={portrait}>{(['graph','slider','figure','quiz'].includes(scene.stage.type)||(scene.stage.type!=='board'&&(itemsOf(scene.stage).length>0||paperStage(scene.stage)||scene.narration.some(sentence=>sentence.cue?.actions?.some(action=>action.type==='callout')))))?stage:<StageFit intrinsic={scene.stage.type==='tree'||scene.stage.type==='board'||itemsOf(scene.stage).length>0}>{stage}</StageFit>}</StageLayoutContext.Provider></div>{player&&<div ref={captionRef} className={styles.captionSlot} data-empty={!caption}>{caption}</div>}{player&&!navigation&&<div ref={playerRef} className={styles.playerSlot}>{player}</div>}</div>
  </div>
  <footer ref={navigation?playerRef:undefined} className={styles.navigation} data-player-area onPointerEnter={()=>{overControls.current=true;if(idle.current)clearTimeout(idle.current);setTransportVisible(true);}} onPointerLeave={event=>{overControls.current=false;leavePlayer(event);if(inPlayer(event.relatedTarget))activity();}}>{navigation}</footer>
  <dialog ref={drawer} className={styles.drawer} aria-label="전체 교육 과정" onCancel={()=>setDrawerOpen(false)} onClick={e=>{if(e.target===e.currentTarget)setDrawerOpen(false);}}><button type="button" className={`${styles.focusButton} ${styles.iconButton}`} aria-label="닫기" title="과정 메뉴 닫기" onClick={()=>setDrawerOpen(false)}><FiX aria-hidden="true"/></button>{sidebarContent}</dialog>
  {overlay}
  {settingsOpen&&<StudioSettings theme={resolvedTheme} onTheme={changeTheme} music={music} onClose={()=>setSettingsOpen(false)}/>}
 </main>;
}
