import {usePortrait} from '../StageLayout';
import {useId,useRef,useState,useEffect} from 'react';
import type {ChalkMark,ChalkSpace} from '@/lib/learn/lessons/chalk';
import {Memo} from './Memo';
import {Pointer} from './marks/Pointer';
import {Circle} from './marks/Circle';
import {Strike} from './marks/Strike';
import {Underline} from './marks/Underline';
import {Arrow} from './marks/Arrow';
import {Bracket} from './marks/Bracket';
import {Shade} from './marks/Shade';
import {Flash} from './marks/Flash';
import type {MarkProps} from './marks/types';
import styles from '../chalk.module.css';
import neon from '../neon.module.css';

/** 필기 층. 지금 보여야 하는 필기(marks)를 종류별 컴포넌트로 그린다. 색과 불투명도는 여기서 정한다. */
export function ChalkLayer({marks,space}:{marks:ChalkMark[];space:ChalkSpace}){
 const portraitLayout=usePortrait(),portrait=space.portrait??portraitLayout;
 const id=useId().replace(/:/g,''),root=useRef<SVGGElement>(null),[scale,setScale]=useState(1);
 useEffect(()=>{const svg=root.current?.ownerSVGElement;if(!svg)return;const measure=()=>{const box=svg.getBoundingClientRect(),v=svg.viewBox.baseVal;setScale(v.width&&v.height?Math.min(box.width/v.width,box.height/v.height):1);};const observer=new ResizeObserver(measure);observer.observe(svg);const mutation=new MutationObserver(measure);mutation.observe(svg,{attributes:true,attributeFilter:['viewBox']});window.addEventListener('resize',measure);measure();return()=>{observer.disconnect();mutation.disconnect();window.removeEventListener('resize',measure);};},[]);
 return <g ref={root} className={styles.layer} data-portrait={portrait||undefined} aria-hidden="true"><defs><pattern id={id+'hatch'} width={8} height={8} patternUnits="userSpaceOnUse"><path d="M-2 2 L2 -2 M0 8 L8 0 M6 10 L10 6" className={styles.hatch}/></pattern></defs>{marks.map(mark=>{
  const a=mark.action,tone=a.color==='accent'?'hand':a.color??(a.type==='handwrite'?'hand':'mark'),color=tone==='hand'?'var(--studio-hand)':tone==='chalk'?'var(--studio-chalk)':'var(--studio-mark)';
  // mark.action의 종류가 곧 컴포넌트다. 종류별 props 타입은 여기서 한 번만 좁힌다.
  const props={mark,space,portrait,scale} as MarkProps<never>;
  const shape=a.type==='pointer'?<Pointer {...props}/>:a.type==='circle'?<Circle {...props}/>:a.type==='strike'?<Strike {...props}/>:a.type==='underline'?<Underline {...props}/>:a.type==='arrow'?<Arrow {...props}/>:a.type==='bracket'?<Bracket {...props}/>:a.type==='shade'?<Shade {...props} color={color} hatch={id+'hatch'}/>:a.type==='handwrite'?<Memo mark={mark} space={space} scale={scale}/>:a.type==='flash'?<Flash {...props}/>:null;
  return <g key={mark.id} className={tone==='hand'?neon.hand:tone==='mark'?neon.mark:undefined} data-chalk={a.type} style={{color,opacity:mark.opacity}}>{shape}</g>;
 })}</g>;
}
