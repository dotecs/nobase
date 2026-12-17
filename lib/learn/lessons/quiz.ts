/**
 * 강의 속 확인 문제의 상태. 보기를 누르면 고르기만 하고, "정답 확인"을 눌러야 제출·채점·기록된다.
 * 무대는 화면 방향이 바뀌면 새로 그려지므로 이 값은 StudioViewer가 들고 있는다.
 */
export type QuizState={choice:string|null;/** 제출한 결과. null이면 아직 채점 전 */result:'correct'|'wrong'|null;/** "모르겠어요"를 눌러 본 적이 있는지(있으면 답을 내지 않고도 넘어갈 수 있다) */asked:boolean};
export const EMPTY_QUIZ:QuizState={choice:null,result:null,asked:false};
/** 채점 전에는 몇 번이든 바꿔 고를 수 있다. 채점한 뒤에는 "다시 풀기"를 눌러야 바뀐다. */
export function selectOption(state:QuizState,id:string):QuizState{return state.result||state.choice===id?state:{...state,choice:id};}
/** 고르지 않았거나 이미 채점한 문제는 그대로 돌려준다 — 부르는 쪽은 값이 바뀐 때만 한 번 기록한다. */
export function submitQuiz(state:QuizState,correct:string):QuizState{return state.choice===null||state.result?state:{...state,result:state.choice===correct?'correct':'wrong'};}
export function retryQuiz(state:QuizState):QuizState{return {...state,choice:null,result:null};}
export function askQuiz(state:QuizState):QuizState{return state.asked?state:{...state,asked:true};}
/** 다음으로 넘어갈 수 있는지: 채점을 마쳤거나 "모르겠어요"로 막힌 곳을 찾아 본 뒤. */
export function quizCanContinue(state:QuizState):boolean{return state.result!==null||state.asked;}

const MATH=/\$\$[\s\S]*?\$\$|\$[^$]*?\$/g;
/** 수식을 뺀 말이 있는 보기인지("최댓값 $6$, 최솟값 $3$"은 말, "$y=2x$"는 수식). 말은 줄을 바꿔도 읽히고 수식은 그렇지 않다. */
export function hasWords(text:string):boolean{return /[^\s,.()~]/.test(text.replace(MATH,''));}
/** 설명형 긴 지문인지. 긴 지문은 왼쪽 정렬로, 조금 작은 글씨로 보여 준다. */
export function longStem(text:string):boolean{
 const plain=text.replace(MATH,math=>'x'.repeat(Math.ceil(math.replace(/\\[a-zA-Z]+|[{}$^_\\]/g,'').length*.6))).replace(/\*\*/g,'');
 return plain.length>90||plain.split('\n').length>2;
}
/**
 * 글을 나누어, 짧은 수식과 거기 붙은 조사("$3$만큼", "$x$축에", 띄어 쓴 "$y=x$ 의")를 한 덩이(glued)로 묶는다. 묶인 덩이 안에서는 줄을 바꾸지 않는다.
 * 긴 수식은 좁은 화면에서 등호·더하기 자리에서 접혀야 하므로 묶지 않는다. 원고 글자는 바꾸지 않는다.
 */
export function glueMath(text:string):{text:string;glued:boolean}[]{
 return text.split(/(\*\*[\s\S]+?\*\*|\$\$[\s\S]*?\$\$|[^\s$*]*\$[^$]+\$(?:[^\s$*]*\$[^$]+\$)*[^\s$*]*(?: (?:의|이|가|을|를|은|는|에|에서|와|과|로|으로)(?=\s))?)/g).filter(Boolean).map(part=>({text:part,glued:/^[^$*]*\$[^$]/.test(part)&&part.replace(/\\[a-zA-Z]+|[{}$^_\\\s]/g,'').length<=16}));
}
/** 보기를 한 열로 놓아야 하는지. 두 열로 놓았을 때의 글 자리(available)와 줄을 바꾸지 않은 글 너비(width)로 정한다. */
export function needsOneColumn(options:{width:number;words:boolean}[],available:number):boolean{
 return options.some(option=>option.width>available*(option.words?1.9:1)+1);
}
