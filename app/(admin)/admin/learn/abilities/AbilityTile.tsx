'use client';
import {useEffect,useRef,useState,type CSSProperties} from 'react';
import type {AtlasAbility} from '@/lib/learn/lessons/ability-atlas';
import {LessonText} from '@/components/learn/lesson/LessonText';
import styles from './abilities.module.css';
export const subjectStyle=(id:string)=>({'--atlas-color':`var(--atlas-${id})`} as CSSProperties);
export function AbilityIcon({ability}:{ability:Pick<AtlasAbility,'id'|'icon'|'order'>}){
 const [failed,setFailed]=useState<string|null>(null);
 const image=useRef<HTMLImageElement>(null);
 useEffect(()=>{if(ability.icon&&image.current?.complete&&!image.current.naturalWidth)setFailed(ability.icon);},[ability.icon]);
 return ability.icon&&failed!==ability.icon
  // Images already include their frame; avoid hundreds of optimization requests.
  // eslint-disable-next-line @next/next/no-img-element
  ? <img ref={image} className={styles.image} src={ability.icon} alt="" loading="lazy" decoding="async" width="192" height="192" onError={()=>setFailed(ability.icon)}/>
  : <span className={styles.placeholder} data-placeholder="true" aria-hidden="true">{ability.order}</span>;
}
export function AbilityTile({ability,selected=false,onSelect}:{ability:AtlasAbility;selected?:boolean;onSelect?:(id:string,button:HTMLButtonElement)=>void}){
 const status=ability.lessons.some(l=>l.published)?'강의 공개됨':ability.lessons.length?'강의 초안':null;
 return <button type="button" className={styles.tile} data-ability-id={ability.id} title={ability.text.includes('$')?undefined:ability.text} aria-label={(ability.label??ability.text).replaceAll('$','')} aria-pressed={selected} onClick={e=>onSelect?.(ability.id,e.currentTarget)}>
  <span className={styles.icon}><AbilityIcon ability={ability}/>{status&&<span className={styles.dot} data-published={ability.lessons.some(l=>l.published)} title={status}><span className={styles.srOnly}>{status}</span></span>}</span>
  <span className={styles.name}><LessonText authored text={ability.label??ability.text}/></span>
 </button>;
}
