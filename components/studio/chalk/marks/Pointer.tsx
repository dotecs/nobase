import {chalkPoint,linePoints} from '@/lib/learn/lessons/chalk';
import {ChalkStroke as Stroke} from '../ChalkStroke';
import styles from '../../chalk.module.css';
import type {MarkProps} from './types';
/** 가리키기: 짧은 선과 머리, 퍼지는 고리. */
export function Pointer({mark,space}:MarkProps<'pointer'>){
 const a=mark.action,position=a.position?chalkPoint(a.position,space):typeof a.at==='object'?chalkPoint(a.at,space):null,p=a.target?chalkPoint(a.target,space):position;
 if(!p)return null;
 return <><Stroke points={linePoints({x:p.x-36,y:p.y-40},p)} progress={mark.progress}/><path d={`M${p.x-12} ${p.y-4} L${p.x} ${p.y} L${p.x-2} ${p.y-13}`}/><circle cx={p.x} cy={p.y} r={10+Math.min(1,mark.elapsed/800)*12} className={styles.ring} style={{opacity:Math.max(0,1-mark.elapsed/800)}}/></>;
}
