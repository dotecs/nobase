'use client';
import { useEffect,useRef,useState } from 'react';
import Link from 'next/link';
import { FiArrowRight,FiBookOpen,FiCheck,FiHelpCircle,FiX } from 'react-icons/fi';
import type { ConceptNode,ConceptEdge,LessonEvent } from '@/lib/learn/lessons/types';
import { answerTrace,initialTrace,traceConcepts } from '@/lib/learn/lessons/trace';
import { LessonText } from './LessonText';
import styles from './trace.module.css';

/** 답을 낸 직후의 겹친 클릭이 다음 단계의 버튼까지 누르지 않게 두는 시간(ms) */
const SETTLE_MS=400;
/**
 * "모르겠어요"를 눌렀을 때 뜨는 '개념 되짚기' 대화 상자. 강의 화면 한가운데에 뜨고 뒤는 흐려진다.
 * 판정과 기록은 lib/learn/lessons/trace.ts 그대로다. 보기를 고르는 것은 화면 안의 상태일 뿐이고, "선택 확인"을 누를 때 한 번만 답을 낸다.
 */
export function ConceptTrace({start,nodes,edges,onEvent,onClose}:{start:string;nodes:ConceptNode[];edges:ConceptEdge[];onEvent:(event:LessonEvent)=>void;onClose:()=>void}){
 const chain=traceConcepts(start,nodes,edges),[state,setState]=useState(initialTrace),[pick,setPick]=useState<string|null>(null);
 const dialog=useRef<HTMLDialogElement>(null),title=useRef<HTMLHeadingElement>(null),live=useRef(state),answeredAt=useRef(-Infinity),downOutside=useRef(false);
 /* 연 자리(모르겠어요 버튼)로 초점을 되돌린다. 열려 있는 동안 뒤의 강의 화면은 스크롤되지 않는다. */
 useEffect(()=>{
  const element=dialog.current,previous=document.activeElement as HTMLElement|null,page=document.documentElement,overflow=page.style.overflow;
  if(element&&!element.open)element.showModal();
  page.style.overflow='hidden';
  return()=>{page.style.overflow=overflow;if(element?.open)element.close();(previous&&previous!==document.body&&previous.isConnected?previous:document.querySelector<HTMLElement>('[data-trace-open]'))?.focus({preventScroll:true});};
 },[]);
 /* 단계가 바뀌거나 결과가 나오면 제목으로 초점을 옮겨 읽어 준다. */
 useEffect(()=>{title.current?.focus({preventScroll:true});},[state.index,state.finished]);
 const node=chain[state.index],gap=chain.find(n=>n.id===state.gap);
 const answer=(correct:boolean,option_id?:string)=>{
  const now=live.current,current=chain[now.index];
  if(now.finished||!current||performance.now()-answeredAt.current<SETTLE_MS)return;
  answeredAt.current=performance.now();
  const next=answerTrace(chain,now,correct);live.current=next;setState(next);setPick(null);
  onEvent({type:'quiz',payload:{kind:'concept_check',concept_id:current.id,option_id,correct,path:next.path}});
  if(next.gap)onEvent({type:'gap',payload:{concept_id:next.gap,path:next.path}});
 };
 const question=node?.check_question??null;
 /* 진행 단계: 지나온 개념은 체크, 지금 묻는 개념(또는 막힌 개념)은 강조한다. */
 const current=state.finished?(gap?chain.indexOf(gap):-1):state.index;
 const heading=!chain.length?'확인 자료를 준비하고 있어요':state.finished?(gap?<><span className={styles.keep}>{gap.name}</span>부터 다시 살펴볼까요?</>:'확인한 개념은 알고 있어요'):null;
 return <dialog ref={dialog} className={styles.dialog} aria-labelledby="trace-title" data-trace onCancel={event=>{event.preventDefault();onClose();}} onKeyDown={event=>{/* Tab은 상자 안에서만 돈다(브라우저 주소 줄로 나가지 않게). */if(event.key!=='Tab')return;const items=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button,a[href]')),first=items[0],last=items.at(-1),active=document.activeElement;if(event.shiftKey&&(active===first||!items.includes(active as HTMLElement))){event.preventDefault();last?.focus();}else if(!event.shiftKey&&active===last){event.preventDefault();first?.focus();}}} onPointerDown={event=>{downOutside.current=event.target===event.currentTarget;}} onClick={event=>{/* 바깥(흐린 배경)을 눌렀다 뗐을 때만 닫는다. 답을 낸 직후 상자 크기가 바뀌며 바깥에 떨어진 겹친 클릭은 넘긴다. */if(event.target===event.currentTarget&&downOutside.current&&performance.now()-answeredAt.current>=SETTLE_MS)onClose();}}>
  <div className={styles.sheet}>
   <button type="button" className={styles.close} aria-label="닫기" onClick={onClose}><FiX aria-hidden="true"/></button>
   <p className={styles.heading}><i aria-hidden="true"/><span><FiBookOpen aria-hidden="true"/>개념 되짚기</span><i aria-hidden="true"/></p>
   {chain.length>0&&<ol className={styles.steps} aria-label="개념 단계" data-count={chain.length}>{chain.map((step,i)=>{const done=state.finished&&!gap?true:i<current;return <li key={step.id} data-state={i===current?'current':done?'done':'todo'} aria-current={i===current?'step':undefined}>
    <em>{done?<FiCheck role="img" aria-label="확인함"/>:i+1}</em><span>{step.name}</span>{i===current&&chain.length>1&&<small>{i+1} / {chain.length}</small>}
   </li>;})}</ol>}
   <div className={styles.scroll}>
    {heading?<h2 id="trace-title" ref={title} tabIndex={-1} className={styles.title}>{heading}</h2>
     :<h2 id="trace-title" ref={title} tabIndex={-1} className={styles.title}>{question?<LessonText authored text={question.stem_md}/>:<><span className={styles.keep}>{node.name}</span>을 설명할 수 있나요?</>}</h2>}
    {!chain.length?<p className={styles.note} role="status">이 개념의 확인 자료가 아직 준비되지 않았습니다.</p>
     :state.finished?<div className={styles.explain} role="status">{gap?<>
       <strong>{gap.name}</strong>
       {gap.one_line&&<div className={styles.line}><LessonText authored text={gap.one_line}/></div>}
       {!gap.one_line&&<p><strong>{gap.name}</strong>부터 다시 살펴보면 좋아요.</p>}
       <div className={styles.links}><Link href={'/learn/concept/'+gap.id}>개념 카드 보기<FiArrowRight aria-hidden="true"/></Link>{gap.lesson_id&&<Link href={'/learn/lesson/'+gap.lesson_id}>연결된 레슨 보기<FiArrowRight aria-hidden="true"/></Link>}</div>
      </>:<p>확인한 개념은 알고 있어요. 개념을 연결하는 연습을 해 봐요.</p>}</div>
     :question&&<div className={styles.options} role="group" aria-label="보기">{question.options.map((option,i)=>{const on=pick===option.id;return <button type="button" key={option.id} className={styles.option} aria-pressed={on} onClick={()=>setPick(option.id)}>
       <span className={styles.number}>{i+1}</span><span className={styles.text}><LessonText authored text={option.text_md}/></span><span className={styles.mark}>{on&&<FiCheck aria-hidden="true"/>}</span>
      </button>;})}</div>}
   </div>
   <div className={styles.actions}>
    {chain.length>0&&!state.finished?<>
     <button type="button" className={styles.ask} onClick={()=>answer(false)}><FiHelpCircle aria-hidden="true"/>아직 모르겠어요</button>
     {question?<button type="button" className={styles.primary} aria-disabled={pick===null||undefined} onClick={()=>{if(pick!==null)answer(pick===question.correct,pick);}}>선택 확인<FiArrowRight aria-hidden="true"/></button>
      :<button type="button" className={styles.primary} onClick={()=>answer(true)}>설명할 수 있어요<FiArrowRight aria-hidden="true"/></button>}
    </>:<button type="button" className={styles.primary} onClick={onClose}>문제로 돌아가기<FiArrowRight aria-hidden="true"/></button>}
   </div>
  </div>
 </dialog>;
}
