import {chalkLine,type ChalkPoint} from '@/lib/learn/lessons/chalk';

/** 화살표 머리. 끝점(to)과 바로 앞 점(previous)으로 방향을 잡는다. 손글씨 화살표와 일반 화살표가 함께 쓴다. */
export function arrowHeadPoints(previous:ChalkPoint,to:ChalkPoint,size=12):ChalkPoint[]{
 const angle=Math.atan2(to.y-previous.y,to.x-previous.x);
 return [{x:to.x-size*Math.cos(angle-.45),y:to.y-size*Math.sin(angle-.45)},to,{x:to.x-size*Math.cos(angle+.45),y:to.y-size*Math.sin(angle+.45)}];
}
export function ArrowHead({previous,to,size=12,className,style}:{previous:ChalkPoint;to:ChalkPoint;size?:number;className?:string;style?:React.CSSProperties}){
 return <path className={className} style={style} d={chalkLine(arrowHeadPoints(previous,to,size))}/>;
}
