import {underlinePoints} from '@/lib/learn/lessons/chalk';
import {ChalkStroke as Stroke} from '../ChalkStroke';
import type {MarkProps} from './types';
/** 밑줄. */
export function Underline({mark,space}:MarkProps<'underline'>){
 return <Stroke points={underlinePoints(mark.action,space)} progress={mark.progress} smooth={mark.action.target.startsWith('axis:')}/>;
}
