type Target={closest:(selector:string)=>unknown};
const TYPING='input:not([type="range"]),textarea,dialog,[role="dialog"],[contenteditable="true"]';
const CONTROLS='button,summary,a,select,[role="button"]';
/**
 * 스페이스로 재생을 여닫을 자리인지. 글자를 쓰는 칸과 대화 상자에서는 넘기지 않는다.
 * 버튼은 키보드(Tab)로 간 경우에만 그 버튼을 누르게 둔다. 마우스로 누른 뒤 남은 초점은 재생/일시정지로 본다.
 * (:focus-visible로는 못 가린다. 크롬은 마우스로 누른 버튼도 키를 누르는 순간 :focus-visible로 바꾼다.)
 */
export function spaceTogglesPlayback(target:Target,tabbed:boolean):boolean{
 if(target.closest(TYPING))return false;
 return !(tabbed&&target.closest(CONTROLS));
}
/** 무대를 눌렀을 때 재생을 여닫을 자리인지. 퀴즈 보기·아이콘·개념 카드처럼 제 할 일이 있는 것은 뺀다. */
export function stageClickToggles(target:Target,moved:number):boolean{
 return moved<=STAGE_CLICK_SLOP&&!target.closest('button,a,input,select,textarea,label,summary,dialog,[role="button"],[role="dialog"],[role="slider"]');
}
/** 이보다 많이 움직였으면 누른 것이 아니라 끈 것(글자 고르기)으로 본다(px) */
export const STAGE_CLICK_SLOP=6;
