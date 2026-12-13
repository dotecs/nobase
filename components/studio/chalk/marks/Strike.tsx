import {strikeTargets,strikePoints} from '@/lib/learn/lessons/strike';
import {ChalkStroke as Stroke} from '../ChalkStroke';
import type {MarkProps} from './types';
/** 지우기 줄: 대상(들)을 사선으로 긋는다. */
export function Strike({mark,space,portrait,scale}:MarkProps<'strike'>){
 const a=mark.action;
 return <g strokeWidth={portrait?2:2.5}>{strikeTargets(a,mark.elapsed).map(({target,progress},i)=>{const box=space.target(target);return box?<g key={i} data-strike-target={target}><Stroke points={strikePoints(box,a.direction,portrait?3/scale:4)} progress={progress}/></g>:null;})}</g>;
}
