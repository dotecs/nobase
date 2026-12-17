'use client';
import {useCallback,useEffect,useState} from 'react';

/** 배경음악 기본 음량. 교수 음성을 가리지 않도록 낮게 둔다. */
export const STUDIO_MUSIC_VOLUME=.12;
/** 음량 막대의 끝(30%). 그 위로는 음성이 묻힌다. */
export const STUDIO_MUSIC_MAX=.3;
export const STUDIO_SOUND_KEY='studio.music';
export type StudioSound={on:boolean;volume:number};
export const DEFAULT_SOUND:StudioSound={on:true,volume:STUDIO_MUSIC_VOLUME};

/** 저장된 설정을 읽는다. 깨진 값은 기본값으로. */
export function parseSound(raw:string|null):StudioSound{
 if(!raw)return DEFAULT_SOUND;
 try{const value=JSON.parse(raw) as Partial<StudioSound>;const volume=typeof value.volume==='number'&&Number.isFinite(value.volume)?Math.max(0,Math.min(STUDIO_MUSIC_MAX,value.volume)):STUDIO_MUSIC_VOLUME;return {on:value.on!==false,volume};}
 catch{return DEFAULT_SOUND;}
}
/** 배경음악 켜기/끄기와 음량. 기기에 기억한다(강의가 바뀌어도 그대로). */
export function useStudioSound(){
 const [sound,setSound]=useState<StudioSound>(DEFAULT_SOUND);
 useEffect(()=>{try{setSound(parseSound(window.localStorage.getItem(STUDIO_SOUND_KEY)));}catch{ /* 저장소를 못 쓰면 기본값으로 둔다. */ }},[]);
 const save=useCallback((next:StudioSound)=>{setSound(next);try{window.localStorage.setItem(STUDIO_SOUND_KEY,JSON.stringify(next));}catch{ /* 이번 강의 동안만 적용된다. */ }},[]);
 const toggle=useCallback(()=>save({...sound,on:!sound.on}),[save,sound]);
 const setVolume=useCallback((volume:number)=>save({on:volume>0,volume:volume>0?Math.max(0,Math.min(STUDIO_MUSIC_MAX,volume)):sound.volume}),[save,sound.volume]);
 return {...sound,toggle,setVolume};
}

/** 설명 음성 음량. 기본은 100%이고, 끄면(음소거) 음량 값은 그대로 기억해 둔다. */
export const STUDIO_VOICE_KEY='studio.voice';
export type StudioVoice={muted:boolean;volume:number};
export const DEFAULT_VOICE:StudioVoice={muted:false,volume:1};
export function parseVoice(raw:string|null):StudioVoice{
 if(!raw)return DEFAULT_VOICE;
 try{const value=JSON.parse(raw) as Partial<StudioVoice>;const volume=typeof value.volume==='number'&&Number.isFinite(value.volume)&&value.volume>0?Math.min(1,value.volume):1;return {muted:value.muted===true,volume};}
 catch{return DEFAULT_VOICE;}
}
/** 실제로 나는 음성 크기(0~1). */
export function voiceLevel(voice:StudioVoice){return voice.muted?0:voice.volume;}
/** 설명 음성 음소거와 음량. 기기에 기억한다. */
export function useStudioVoice(){
 const [voice,setVoice]=useState<StudioVoice>(DEFAULT_VOICE);
 useEffect(()=>{try{setVoice(parseVoice(window.localStorage.getItem(STUDIO_VOICE_KEY)));}catch{ /* 저장소를 못 쓰면 기본값으로 둔다. */ }},[]);
 const save=useCallback((next:StudioVoice)=>{setVoice(next);try{window.localStorage.setItem(STUDIO_VOICE_KEY,JSON.stringify(next));}catch{ /* 이번 강의 동안만 적용된다. */ }},[]);
 const toggle=useCallback(()=>save({...voice,muted:!voice.muted}),[save,voice]);
 const setVolume=useCallback((volume:number)=>save(volume>0?{muted:false,volume:Math.min(1,volume)}:{muted:true,volume:voice.volume}),[save,voice.volume]);
 return {...voice,level:voiceLevel(voice),toggle,setVolume};
}
