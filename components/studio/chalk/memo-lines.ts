/** 원고 규칙: 손글씨 한 줄은 22자 이내(style-lint `memo-long-line`). 이 길이까지는 화면에서도 한 줄이다. */
export const MEMO_LINE_MAX=22;
/** 강의 참조 머리 줄. 이 줄 다음 줄이 강의 제목이다("개념 →" / "15강 함수의 관계식과 그래프"). */
export const MEMO_REFERENCE_LEAD=/^개념\s*(?:→|->)$/;
export type MemoLine={kind:'line';text:string;keep:boolean}|{kind:'reference';lead:string;title:string};
/**
 * 손글씨 글을 화면 줄로 나눈다. 줄은 원고의 `\n`에서만 나뉜다.
 * - 22자 이내 줄은 keep=true: 화면에서 꺾지 않는다(폭이 모자라면 글자를 줄인다).
 * - 22자를 넘는 줄(옛 원고)은 keep=false: 낱말 사이에서 꺾인다.
 * - "개념 →" 줄과 그 다음 줄은 강의 참조 한 덩이로 묶는다.
 */
export function memoLines(text:string):MemoLine[]{
 const rows=text.split('\n'),lines:MemoLine[]=[];
 for(let i=0;i<rows.length;i++){
  const row=rows[i];
  if(MEMO_REFERENCE_LEAD.test(row.trim())&&rows[i+1]?.trim()){lines.push({kind:'reference',lead:row.trim(),title:rows[i+1].trim()});i++;continue;}
  lines.push({kind:'line',text:row,keep:[...row].length<=MEMO_LINE_MAX});
 }
 return lines;
}
/** 폭이 모자랄 때 글자를 줄이는 비율. 가장 긴 줄(natural)이 쓸 수 있는 폭(available)에 들어가게 하되 60% 아래로는 줄이지 않는다. */
export const MEMO_MIN_FIT=.6;
export function memoFit(natural:number,available:number){return natural>0&&natural>available?Math.max(MEMO_MIN_FIT,available/natural):1;}
