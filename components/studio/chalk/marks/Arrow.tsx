import {arrowEndpoints,bentArrowEndpoints} from '@/lib/learn/lessons/pointing';
import {arcPoints,linePoints} from '@/lib/learn/lessons/chalk';
import {ChalkStroke as Stroke} from '../ChalkStroke';
import {ArrowHead} from '../ArrowHead';
import styles from '../../chalk.module.css';
import type {MarkProps} from './types';
/** 화살표: 곧은 선 또는 위·아래로 굽은 선, 가운데에 라벨. */
export function Arrow({mark,space}:MarkProps<'arrow'>){
 const a=mark.action,endpoints=a.bend?bentArrowEndpoints(a.from,a.to,a.bend,space):arrowEndpoints(a.from,a.to,space);
 if(!endpoints)return null;
 const {start:from,end:to}=endpoints,span=Math.hypot(to.x-from.x,to.y-from.y),lift=(a.bend==='down'?1:-1)*(a.height??Math.max(28,span*.35)),pts=a.bend?arcPoints(from,to,lift):linePoints(from,to),mid=pts[Math.floor(pts.length/2)];
 return <><Stroke points={pts} progress={mark.progress}/><ArrowHead previous={pts[pts.length-2]} to={to}/>{a.label&&<text className={styles.handLabel} x={mid.x} y={mid.y-10}>{a.label}</text>}</>;
}
