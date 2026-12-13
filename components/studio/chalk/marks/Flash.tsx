import {curvePath} from '@/lib/learn/lessons/graph';
import styles from '../../chalk.module.css';
import type {MarkProps} from './types';
/** 번쩍: 곡선(fn:n)이면 곡선을, 아니면 대상 상자를 잠깐 밝힌다. */
export function Flash({mark,space}:MarkProps<'flash'>){
 const a=mark.action,fn=a.target.match(/^fn:(\d+)$/),expr=fn?space.fns?.[Number(fn[1])]?.expr:null,box=space.target(a.target),opacity=.4+.6*Math.sin(Math.min(1,mark.elapsed/600)*Math.PI);
 if(expr)return <path d={curvePath(expr,space.x,space.y,space.params,{width:space.sx(space.x[1]),height:space.sy(space.y[0]),left:space.sx(space.x[0]),right:0,top:space.sy(space.y[1]),bottom:0})} className={styles.flashCurve} style={{opacity}}/>;
 if(box)return <rect x={box.left-4} y={box.top-4} width={Math.max(8,box.right-box.left+8)} height={Math.max(8,box.bottom-box.top+8)} rx={8} className={styles.flash} style={{opacity}}/>;
 return null;
}
