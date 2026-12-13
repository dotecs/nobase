import {chalkPoint,circlePoints} from '@/lib/learn/lessons/chalk';
import {ChalkStroke as Stroke} from '../ChalkStroke';
import type {MarkProps} from './types';
/** 동그라미: 대상 상자를 감싸거나, 좌표와 반지름으로 그린다. */
export function Circle({mark,space,portrait,scale}:MarkProps<'circle'>){
 const a=mark.action,position=a.position?chalkPoint(a.position,space):typeof a.at==='object'?chalkPoint(a.at,space):null,box=a.target?space.target(a.target):null,center=box??position;
 if(!center)return null;
 const rx=a.rx!==undefined?Math.abs(space.sx(a.rx)-space.sx(0)):box?(box.right-box.left)/2+(portrait?4/scale:12):0,ry=a.ry!==undefined?Math.abs(space.sy(a.ry)-space.sy(0)):box?(box.bottom-box.top)/2+(portrait?4/scale:10):0;
 return <Stroke points={circlePoints(center,rx,ry)} progress={mark.progress} close/>;
}
