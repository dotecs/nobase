import type {ChalkMark,ChalkSpace} from '@/lib/learn/lessons/chalk';
import type {ChalkAction} from '@/lib/learn/lessons/chalk-schema';
/** 필기 요소 하나가 받는 것. scale은 SVG 좌표 1이 화면에서 몇 px인지(세로 화면의 여백 보정에 쓴다). */
export type MarkProps<T extends ChalkAction['type']>={mark:ChalkMark&{action:Extract<ChalkAction,{type:T}>};space:ChalkSpace;portrait:boolean;scale:number};
