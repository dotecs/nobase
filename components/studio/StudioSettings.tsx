'use client';
import {useEffect,useRef} from 'react';
import {FiMoon,FiMusic,FiSun,FiX} from 'react-icons/fi';
import {STUDIO_MUSIC_MAX} from './sound/useStudioSound';
import styles from './settings.module.css';

export type SettingsMusic={on:boolean;volume:number;onToggle:()=>void;onVolume:(volume:number)=>void};
type Theme='dark'|'light';
/**
 * 강의 환경 설정. 재생 바에는 지금 듣는 데 필요한 것(재생·음량·속도·자막)만 두고,
 * 한 번 정해 두면 되는 것(배경음악, 화면 밝기)은 여기에 모은다. 값은 전과 같은 자리에 기억한다.
 */
export function StudioSettings({theme,onTheme,music,onClose}:{theme:Theme;onTheme:(theme:Theme)=>void;music?:SettingsMusic;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),downOutside=useRef(false);
 useEffect(()=>{const element=dialog.current,previous=document.activeElement as HTMLElement|null;if(element&&!element.open){element.showModal();element.focus({preventScroll:true});}return()=>{if(element?.open)element.close();if(previous?.isConnected)previous.focus({preventScroll:true});};},[]);
 const percent=music?Math.round(music.volume/STUDIO_MUSIC_MAX*100):0;
 return <dialog ref={dialog} tabIndex={-1} className={styles.dialog} aria-labelledby="studio-settings-title" data-studio-settings onCancel={event=>{event.preventDefault();onClose();}} onPointerDown={event=>{downOutside.current=event.target===event.currentTarget;}} onClick={event=>{if(event.target===event.currentTarget&&downOutside.current)onClose();}}>
  <div className={styles.sheet}>
   <header className={styles.head}><h2 id="studio-settings-title">강의 환경 설정</h2><button type="button" className={styles.close} aria-label="닫기" onClick={onClose}><FiX aria-hidden="true"/></button></header>
   {music&&<section className={styles.group} aria-labelledby="studio-settings-music">
    <div className={styles.row}>
     <span className={styles.label}><FiMusic aria-hidden="true"/><span><b id="studio-settings-music">배경음악</b><small>설명 밑에 조용히 깔리는 음악이에요.</small></span></span>
     <button type="button" role="switch" className={styles.switch} aria-checked={music.on} aria-labelledby="studio-settings-music" onClick={music.onToggle}><i aria-hidden="true"/><span>{music.on?'켜짐':'꺼짐'}</span></button>
    </div>
    <label className={styles.slider} data-off={!music.on||undefined}><span>배경음악 크기</span><input type="range" min={0} max={STUDIO_MUSIC_MAX} step={.01} value={music.volume} disabled={!music.on} aria-valuetext={percent+'%'} style={{['--progress' as string]:percent+'%'}} onChange={event=>{const value=Number(event.target.value);if(value>0)music.onVolume(value);}}/><output>{percent}%</output></label>
   </section>}
   <section className={styles.group} aria-labelledby="studio-settings-theme">
    <div className={styles.row}>
     <span className={styles.label}>{theme==='dark'?<FiMoon aria-hidden="true"/>:<FiSun aria-hidden="true"/>}<span><b id="studio-settings-theme">화면 밝기</b><small>강의 화면의 바탕을 고릅니다.</small></span></span>
     <span className={styles.choice} role="group" aria-labelledby="studio-settings-theme">{([['light','밝게'],['dark','어둡게']] as const).map(([value,text])=><button type="button" key={value} aria-pressed={theme===value} onClick={()=>{if(theme!==value)onTheme(value);}}>{text}</button>)}</span>
    </div>
   </section>
   <p className={styles.note}>설정은 이 기기에 기억해 두고, 다른 강의에서도 그대로 씁니다.</p>
  </div>
 </dialog>;
}
