import {describe,expect,it} from 'vitest';
import {EMPTY_QUIZ,askQuiz,glueMath,hasWords,longStem,needsOneColumn,quizCanContinue,retryQuiz,selectOption,submitQuiz} from './quiz';

describe('확인 문제: 고르기와 제출을 나눈다',()=>{
 it('제출 전에는 몇 번이든 바꿔 고르고, 채점은 일어나지 않는다',()=>{
  const b=selectOption(selectOption(EMPTY_QUIZ,'a'),'b');
  expect(b).toEqual({choice:'b',result:null,asked:false});expect(quizCanContinue(b)).toBe(false);
 });
 it('고르지 않고는 제출할 수 없고, 같은 답을 두 번 제출해도 값이 바뀌지 않는다',()=>{
  expect(submitQuiz(EMPTY_QUIZ,'a')).toBe(EMPTY_QUIZ);
  const once=submitQuiz(selectOption(EMPTY_QUIZ,'a'),'a');
  expect(once.result).toBe('correct');expect(submitQuiz(once,'a')).toBe(once);expect(selectOption(once,'b')).toBe(once);
 });
 it('오답 뒤에 다시 풀 수 있고, 모르겠어요를 눌러 본 기록은 남는다',()=>{
  const wrong=submitQuiz(selectOption(askQuiz(EMPTY_QUIZ),'b'),'a');
  expect(wrong.result).toBe('wrong');expect(retryQuiz(wrong)).toEqual({choice:null,result:null,asked:true});
 });
 it('답을 내거나 모르겠어요를 거쳐야 넘어갈 수 있다',()=>{
  expect(quizCanContinue(EMPTY_QUIZ)).toBe(false);expect(quizCanContinue(askQuiz(EMPTY_QUIZ))).toBe(true);
  expect(quizCanContinue(submitQuiz(selectOption(EMPTY_QUIZ,'b'),'a'))).toBe(true);
 });
});
describe('확인 문제: 글 길이에 맞춘 배치',()=>{
 it('수식만 있는 보기와 말이 섞인 보기를 가른다',()=>{
  expect(hasWords('$-\\dfrac13x$')).toBe(false);expect(hasWords('$-3,\\ 2$, $6$')).toBe(false);expect(hasWords('최댓값 $6$, 최솟값 $3$')).toBe(true);
 });
 it('수식은 한 줄에 들어가지 않으면, 말은 두 줄을 넘기면 한 열로 바꾼다',()=>{
  expect(needsOneColumn([{width:90,words:false}],100)).toBe(false);expect(needsOneColumn([{width:120,words:false}],100)).toBe(true);
  expect(needsOneColumn([{width:180,words:true}],100)).toBe(false);expect(needsOneColumn([{width:220,words:true}],100)).toBe(true);
 });
 it('짧은 수식은 붙은 조사와 묶고, 긴 수식과 굵은 글은 그대로 둔다. 원고 글자는 바뀌지 않는다',()=>{
  const stem='$y$축 방향으로 $3$만큼 옮긴 그래프가 **아닌** 것은?';
  expect(glueMath(stem).filter(p=>p.glued).map(p=>p.text)).toEqual(['$y$축','$3$만큼']);expect(glueMath(stem).map(p=>p.text).join('')).toBe(stem);
  expect(glueMath('$x<0$ 의 해는?').map(p=>p.text)).toEqual(['$x<0$ 의',' 해는?']);
  expect(glueMath('점 $(1,\\ 3)$이고 위로').filter(p=>p.glued).map(p=>p.text)).toEqual(['$(1,\\ 3)$이고']);
  expect(glueMath('$x-\\dfrac{x^3}{3!}+\\dfrac{x^5}{5!}-\\dfrac{x^7}{7!}+\\dfrac{x^9}{9!}$').some(p=>p.glued)).toBe(false);
  expect(glueMath('값은? $$x=1$$').some(p=>p.glued)).toBe(false);
 });
 it('짧은 지문은 가운데, 긴 설명형 지문은 왼쪽에 맞춘다',()=>{
  expect(longStem('다음 중 유리수가 **아닌** 것은?')).toBe(false);
  expect(longStem('이차함수 $y=x^2+4x+k$ 의 그래프를 $y$축 방향으로 $3$만큼 평행이동했더니 $x$축에 접한다. 상수 $k$의 값은?')).toBe(false);
  expect(longStem('어떤 물체가 '.repeat(20))).toBe(true);
 });
});
