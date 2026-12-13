'use client';
import { useEffect, useRef, useState } from 'react';
import {nearBox} from '@/lib/learn/lessons/position';
import {boxAnchor,targetAnchor} from '@/lib/learn/lessons/pointing';
import { chalkPoint, curvedArrow, memoArrowStart, rotatedMemoBounds, type ChalkMark, type ChalkSpace } from '@/lib/learn/lessons/chalk';
import { ChalkStroke } from './ChalkStroke';
import { ArrowHead } from './ArrowHead';
import { MemoLines } from './MemoLines';
import { memoFit } from './memo-lines';
import { useMemoConcept } from './MemoContext';
import styles from '../chalk.module.css';

/**
 * 손글씨 한 덩이: 자리 잡기, 왼→오 잘라 보이기, 대상까지의 화살표.
 * 원고의 한 줄(22자 이내)은 꺾지 않는다. 무대가 좁아 들어가지 않으면 이 덩이의 글자를 줄인다(fit).
 */
export function Memo({ mark, space, scale }: { mark: ChalkMark; space: ChalkSpace; scale: number }) {
  const text = useRef<HTMLSpanElement>(null);
  const [measured, setMeasured] = useState<{ width: number; height: number; natural: number } | null>(null);
  const [fit, setFit] = useState(1), fitRef = useRef(1), availableRef = useRef(Infinity);
  const openConcept = useMemoConcept();
  useEffect(() => {
    const element = text.current;
    if (!element) return;
    const measure = () => {
      // natural: 글자를 줄이기 전의 가장 긴 줄 폭. 꺾지 않는 줄은 상자 밖으로 넘치므로 scrollWidth로 잰다.
      const natural = Math.max(element.offsetWidth, element.scrollWidth) / fitRef.current;
      const nextFit = memoFit(natural, availableRef.current);
      if (Math.abs(nextFit - fitRef.current) > .005) { fitRef.current = nextFit; setFit(nextFit); }
      const next = { width: element.offsetWidth, height: element.offsetHeight, natural };
      setMeasured(previous => previous?.width === next.width && previous?.height === next.height && previous?.natural === next.natural ? previous : next);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, []);
  const action = mark.action;
  const left = space.sx(space.x[0]), right = space.sx(space.x[1]);
  const available = Math.max(1, right - left - (space.portrait ? 24 : 12));
  useEffect(() => {
    availableRef.current = available;
    if (!measured) return;
    const nextFit = memoFit(measured.natural, available);
    if (Math.abs(nextFit - fitRef.current) > .005) { fitRef.current = nextFit; setFit(nextFit); }
  }, [available, measured]);
  if (action.type !== 'handwrite') return null;
  const position = action.position ?? (typeof action.at === 'object' ? action.at : null);
  if (!position) return null;
  const override=space.noteBoxes?.['memo:'+mark.id];
  const anchor = override?{x:override.left,y:override.top+26}:chalkPoint(position, space);
  if(!anchor)return null;
  const top = Math.min(space.sy(space.y[0]), space.sy(space.y[1]));
  const bottom = Math.max(space.sy(space.y[0]), space.sy(space.y[1]));
  const fontSize = space.portrait?20:Math.max(28 * Math.min(1, (right - left) / 1100), 14 / Math.max(.1, scale));
  // 재기 전(서버 렌더)에는 예전 기준 폭으로 자리를 잡고, 잰 뒤에는 실제 폭을 쓴다.
  const fallbackWidth = space.portrait?available:Math.max(1, Math.min(440 * fontSize / 28, available));
  const width = measured ? Math.min(available, measured.width) : fallbackWidth;
  const height = measured?.height ?? Math.max(110, fontSize * 5);
  const offset = !space.portrait&&action.align === 'middle' ? width / 2 : 0;
  if('near' in position&&!override){const target=space.target(position.near);if(target){const box=nearBox(target,width,height,position.side,position.gap);anchor.x=box.left+offset;anchor.y=box.top+26;}}
  if(!override){
  anchor.x = Math.max(left + offset + 8, Math.min(right - width + offset, anchor.x));
  anchor.y = Math.max(top + 32, Math.min(bottom - height + 26, anchor.y));
  }
  const rotation = space.portrait?0:action.rotate ?? 0;
  const bounds = rotatedMemoBounds({ left: anchor.x - offset, top: anchor.y - 26, width, height }, anchor, rotation);
  const arrowTo = space.portrait&&action.arrow_to&&!('target' in action.arrow_to)?undefined:action.arrow_to;
  const destination = arrowTo ? ('target' in arrowTo ? targetAnchor(arrowTo.target, bounds, space, arrowTo.anchor) : chalkPoint(arrowTo, space)) : null;
  const start = destination ? space.portrait?boxAnchor(bounds,destination,'edge',0):memoArrowStart(bounds, destination) : null;
  const target = start && arrowTo && 'target' in arrowTo ? targetAnchor(arrowTo.target, start, space, arrowTo.anchor) : destination;
  const points = start && target && measured ? space.portrait?[start,target]:curvedArrow(start, target) : [];
  const previous = points.at(-2);
  const progress = Math.max(0, Math.min(1, (mark.elapsed - (target ? 400 : 0)) / 400));
  const concept = openConcept && action.concept_id ? action.concept_id : undefined;
  const size = space.portrait?'20px':'max(calc(var(--studio-type-hand) * '+Math.min(1,(right-left)/1100)+'), '+(14/Math.max(.1,scale))+'px)';
  return <>
    {target && previous && measured && <g data-memo-arrow>
      <ChalkStroke points={points} progress={Math.min(1, mark.elapsed / 400)} smooth />
      <ArrowHead className={styles.arrowHead} style={{ opacity: mark.elapsed < 400 ? 0 : 1 }} previous={previous} to={target} size={space.portrait?6:12} />
    </g>}
    <foreignObject x={anchor.x - offset} y={anchor.y - 26} width={width} height={height} overflow="visible" transform={'rotate(' + rotation + ' ' + anchor.x + ' ' + anchor.y + ')'}>
      <div className={styles.memo} data-fit={fit<1||undefined} style={{ fontSize: fit<1?'calc('+size+' * '+fit.toFixed(3)+')':size, width: 'max-content', maxWidth: available, textAlign: action.align === 'middle' ? 'center' : 'left', clipPath: 'inset(0 ' + (100 - progress * 100) + '% 0 0)' }}>
        <span ref={text} className={styles.memoText} data-memo-text data-stage-target={'memo:'+mark.id}
          {...(concept?{role:'button',tabIndex:0,'data-memo-concept':concept,title:'개념 카드 열기',onClick:()=>openConcept!(concept),onKeyDown:(event:React.KeyboardEvent)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openConcept!(concept);}}}:{})}>
          <MemoLines text={action.text} tex={action.tex}/>
        </span>
      </div>
    </foreignObject>
  </>;
}
