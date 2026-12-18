'use client';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {FiAlertCircle,FiArrowRight,FiBookOpen,FiCheck,FiHelpCircle,FiRotateCcw,FiX} from 'react-icons/fi';
import {StandardGraph} from '@/components/learn/StandardGraph';
import {LessonText} from '@/components/learn/lesson/LessonText';
import {EMPTY_QUIZ,askQuiz,hasWords,glueMath,longStem,needsOneColumn,quizCanContinue,retryQuiz,selectOption,submitQuiz,type QuizState} from '@/lib/learn/lessons/quiz';
import type {Scene} from '@/lib/learn/lessons/schema';
import styles from './quiz.module.css';

export type QuizControl={state:QuizState;onChange:(state:QuizState)=>void;/** 채점을 마쳤거나 "모르겠어요"를 거친 뒤 다음으로 */onContinue:()=>void};
type Quiz=Extract<Scene['stage'],{type:'quiz'}>;
/** 제출 직후의 겹친 클릭(더블 클릭·Enter 반복)이 같은 자리에 생긴 "계속"까지 누르지 않게 두는 시간(ms) */
const SETTLE_MS=400;
const useBrowserLayoutEffect=typeof window==='undefined'?useEffect:useLayoutEffect;

function QuizText({text}:{text:string}){return <>{glueMath(text).map((part,i)=>part.glued?<span key={i} className={styles.glue}><LessonText authored text={part.text}/></span>:<LessonText key={i} authored text={part.text}/>)}</>;}

export function QuizStage({stage,control,onTrace,onQuiz}:{stage:Quiz;control?:QuizControl;onTrace:(id:string)=>void;onQuiz:(id:string,correct:boolean)=>void}){
 const [local,setLocal]=useState(EMPTY_QUIZ),state=control?.state??local,change=control?.onChange??setLocal;
 const frame=useRef<HTMLElement>(null),scroller=useRef<HTMLDivElement>(null),result=useRef<HTMLDivElement>(null),submittedAt=useRef(-Infinity);
 useQuizLayout(frame,stage);
 const settled=()=>performance.now()-submittedAt.current>SETTLE_MS;
 const submit=()=>{const next=submitQuiz(state,stage.correct);if(next===state||!settled())return;submittedAt.current=performance.now();change(next);onQuiz(next.choice!,next.result==='correct');};
 const proceed=()=>{if(settled())control?.onContinue();};
 const graded=state.result!==null,wasGraded=useRef(graded);
 /* 결과는 버튼 아래에 붙으므로 문제와 보기는 움직이지 않는다. 좁은 화면에서 가려졌을 때만 그만큼 올려 보여 준다. */
 useEffect(()=>{
  const before=wasGraded.current;wasGraded.current=graded;if(!graded||before)return;
  const box=result.current,view=scroller.current;if(!box||!view)return;
  box.focus({preventScroll:true});
  const hidden=box.getBoundingClientRect().bottom-view.getBoundingClientRect().bottom+8,room=box.getBoundingClientRect().top-view.getBoundingClientRect().top-8;
  if(hidden>0)view.scrollBy({top:Math.min(hidden,room),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 },[graded]);
 const status=(id:string)=>graded?(id===stage.correct?'correct':id===state.choice?'wrong':'rest'):id===state.choice?'selected':undefined;
 return <section ref={frame} className={styles.frame} aria-label="확인 문제" data-quiz data-long={longStem(stage.stem_md)||undefined} data-words={stage.options.some(option=>hasWords(option.text_md))||undefined} data-graph={!!stage.graph||undefined} data-graded={graded||undefined}>
  <div ref={scroller} className={styles.scroller}><div className={styles.quiz}>
   <div className={styles.heading}><i aria-hidden="true"/><span><FiBookOpen aria-hidden="true"/>확인 문제</span><i aria-hidden="true"/></div>
   {stage.graph&&<div className={styles.graph}><StandardGraph {...stage.graph}/></div>}
   <div className={styles.stem}><QuizText text={stage.stem_md}/></div>
   <div className={styles.options} role="group" aria-label="보기">{stage.options.map((option,i)=>{const mark=status(option.id);return <button type="button" key={option.id} className={styles.option} data-status={mark} aria-pressed={state.choice===option.id} aria-disabled={graded||undefined} onClick={()=>change(selectOption(state,option.id))}>
    <span className={styles.number}>{i+1}</span>
    <span className={styles.body} data-option-body><span className={styles.text} data-option-text><QuizText text={option.text_md}/></span></span>
    <span className={styles.mark}>{mark==='wrong'?<FiX role="img" aria-label="내가 고른 오답"/>:mark==='correct'?<FiCheck role="img" aria-label="정답"/>:mark==='selected'?<FiCheck aria-hidden="true"/>:null}</span>
   </button>;})}</div>
   <div className={styles.actions} data-quiz-actions>
    <button type="button" className={styles.ask} data-trace-open data-asked={state.asked||undefined} onClick={()=>{change(askQuiz(state));onTrace(stage.trace_concept_id);}}><FiHelpCircle aria-hidden="true"/>모르겠어요</button>
    <div className={styles.next}>
     {graded&&<button type="button" className={styles.quiet} onClick={()=>{if(settled())change(retryQuiz(state));}}><FiRotateCcw aria-hidden="true"/>다시 풀기</button>}
     {!graded&&quizCanContinue(state)&&<button type="button" className={styles.quiet} onClick={proceed}>넘어가기</button>}
     {graded?<button key="next" type="button" className={styles.primary} onClick={proceed}>계속<FiArrowRight aria-hidden="true"/></button>
      :<button key="submit" type="button" className={styles.primary} aria-disabled={state.choice===null||undefined} onClick={submit}>정답 확인<FiArrowRight aria-hidden="true"/></button>}
    </div>
   </div>
   {graded&&<div ref={result} tabIndex={-1} className={styles.result} data-result={state.result} role="status"><strong>{state.result==='correct'?<FiCheck aria-hidden="true"/>:<FiAlertCircle aria-hidden="true"/>}{state.result==='correct'?'맞았어요.':'다시 살펴봐요.'}</strong><div><QuizText text={stage.explain}/></div></div>}
  </div></div>
 </section>;
}

/**
 * 글이 들어갈 자리를 재어 배치를 정한다(문제가 바뀌거나 플레이어 크기가 바뀔 때만).
 * data-columns: 보기가 두 열에 들어가지 않으면 1, 낮은 화면의 짧은 보기 네 개는 4 · data-tight: 한 화면에 안 들어가면 여백부터 줄인다 · data-overflow: 그래도 넘치면 안에서 스크롤하고 버튼 줄을 아래에 붙인다.
 * 채점 결과는 계산에 넣지 않는다 — 결과가 나와도 문제와 보기가 움직이지 않는다.
 */
function useQuizLayout(frame:React.RefObject<HTMLElement|null>,stage:Quiz){
 useBrowserLayoutEffect(()=>{
  const root=frame.current;if(!root)return;
  const measure=()=>{
   const texts=[...root.querySelectorAll<HTMLElement>('[data-option-text]')],body=root.querySelector<HTMLElement>('[data-option-body]'),actions=root.querySelector<HTMLElement>('[data-quiz-actions]'),view=root.firstElementChild as HTMLElement|null;
   if(!body||!actions||!view||!root.clientWidth)return;
   delete root.dataset.tight;delete root.dataset.overflow;
   root.dataset.columns='2';root.dataset.measure='true';
   const widths=texts.map((text,i)=>({width:text.offsetWidth,words:hasWords(stage.options[i]?.text_md??'')}));
   const one=needsOneColumn(widths,body.clientWidth);
   delete root.dataset.measure;root.dataset.columns=one?'1':'2';
   const over=()=>actions.offsetTop+actions.offsetHeight>root.clientHeight+1;
   if(over())root.dataset.tight='true';
   /* 휴대폰 가로처럼 낮은 화면에서는 짧은 보기 네 개를 한 줄에 둔다. */
   if(over()&&!one&&texts.length===4){root.dataset.columns='4';if(needsOneColumn(widths,body.clientWidth))root.dataset.columns='2';}
   if(over())root.dataset.overflow='true';
  };
  measure();
  let alive=true;void document.fonts?.ready.then(()=>{if(alive)measure();});
  const observer=new ResizeObserver(measure);observer.observe(root);
  return()=>{alive=false;observer.disconnect();};
 },[frame,stage]);
}
