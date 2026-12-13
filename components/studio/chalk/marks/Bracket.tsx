import {bracketPoints} from '@/lib/learn/lessons/chalk';
import {ChalkStroke as Stroke} from '../ChalkStroke';
import styles from '../../chalk.module.css';
import type {MarkProps} from './types';
/** 구간 괄호: 축을 따라 구간을 묶고 라벨을 단다. */
export function Bracket({mark,space,portrait}:MarkProps<'bracket'>){
 const a=mark.action,side=a.label_pos==='above'?-1:1;
 const from=a.axis==='x'?{x:space.sx(a.from),y:space.sy(0)+side*(portrait?20:36)}:{x:space.sx(0)-side*(portrait?20:36),y:space.sy(a.from)},to=a.axis==='x'?{x:space.sx(a.to),y:space.sy(0)+side*(portrait?20:36)}:{x:space.sx(0)-side*(portrait?20:36),y:space.sy(a.to)},normal=a.axis==='x'?{x:0,y:side*8}:{x:-side*8,y:0},points=bracketPoints(from,to,{x:normal.x/8,y:normal.y/8});
 return <><Stroke points={points} progress={mark.progress}/>{a.label&&<text className={styles.bracketLabel} x={(from.x+to.x)/2+normal.x*2+(a.axis==='y'?-side*22:0)} y={(from.y+to.y)/2+normal.y*3+(a.axis==='x'?side*22:0)}>{a.label}</text>}</>;
}
