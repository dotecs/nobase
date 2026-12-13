import {shadePath} from '@/lib/learn/lessons/chalk';
import type {MarkProps} from './types';
/** 영역 칠: 옅은 면과 빗금. hatch는 ChalkLayer가 만든 빗금 무늬 id. */
export function Shade({mark,space,color,hatch}:MarkProps<'shade'>&{color:string;hatch:string}){
 const d=shadePath(mark,space);
 return <><path d={d} fill={color} fillOpacity={.13} stroke="none"/><path d={d} fill={`url(#${hatch})`} stroke="none"/></>;
}
