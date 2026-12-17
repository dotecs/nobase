import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it,vi} from 'vitest';
import {QuizStage} from '@/components/studio/stages/QuizStage';
import {useLessonCompletion} from '@/components/studio/useLessonCompletion';
import {EMPTY_QUIZ,type QuizState} from './quiz';
import {lessonSchema,type Scene} from './schema';

type Quiz=Extract<Scene['stage'],{type:'quiz'}>;
const lesson=lessonSchema.parse(JSON.parse(readFileSync('content/lessons/rm-01.json','utf8')));
const stage=lesson.scenes.at(-1)!.stage as Quiz;
const wrong=stage.options.find(o=>o.id!==stage.correct)!.id;
const render=(state:Partial<QuizState>={})=>renderToStaticMarkup(<QuizStage stage={stage} control={{state:{...EMPTY_QUIZ,...state},onChange:()=>{},onContinue:()=>{}}} onTrace={()=>{}} onQuiz={()=>{}}/>);
const button=(html:string,label:string)=>(html.match(/<button[\s\S]*?<\/button>/g)??[]).find(b=>b.includes(label));

describe('확인 문제 화면',()=>{
 it('고르기 전에는 정답 확인이 꺼져 있고, 넘어가는 버튼이 없다',()=>{
  const html=render();
  expect(button(html,'정답 확인')).toContain('aria-disabled="true"');expect(button(html,'모르겠어요')).toBeTruthy();
  expect(html).not.toMatch(/계속|넘어가기|다시 풀기/);expect(html).toContain('<strong>아닌</strong>');
 });
 it('고른 것만 표시하고, 채점 전에는 정답과 해설이 화면 어디에도 없다',()=>{
  for(const choice of [stage.correct,wrong]){const html=render({choice});
   expect(html.match(/data-status="[a-z]+"/g)).toEqual(['data-status="selected"']);expect(html).not.toMatch(/맞았어요|다시 살펴봐요|aria-label="정답"/);expect(button(html,'정답 확인')).not.toContain('aria-disabled');}
 });
 it('오답이면 고른 보기와 정답을 함께, 글로도 구분해 보여 주고 다시 풀 수 있다',()=>{
  const html=render({choice:wrong,result:'wrong'});
  expect(html).toContain('aria-label="내가 고른 오답"');expect(html).toContain('aria-label="정답"');expect(html).toContain('다시 살펴봐요.');
  expect(button(html,'다시 풀기')).toBeTruthy();expect(button(html,'계속')).toBeTruthy();expect(button(html,'정답 확인')).toBeUndefined();
 });
 it('정답이면 해설과 계속을, 모르겠어요를 거치면 넘어가기를 보여 준다',()=>{
  const html=render({choice:stage.correct,result:'correct'});
  expect(html).toContain('맞았어요.');expect(html).not.toContain('내가 고른 오답');expect(button(html,'계속')).toBeTruthy();
  expect(button(render({asked:true}),'넘어가기')).toBeTruthy();
 });
 it('색은 스튜디오 토큰만 쓴다',()=>{expect(readFileSync('components/studio/stages/quiz.module.css','utf8')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);});
});

describe('강의 화면과의 연결',()=>{
 const viewer=readFileSync('components/studio/StudioViewer.tsx','utf8');
 it('재생 바의 계속으로 확인 문제를 건너뛸 수 없고, 채점하거나 말이 끝나면 자막을 거둔다',()=>{
  expect(viewer).toContain('waiting={!isQuiz&&(');expect(viewer).toContain('caption={isQuiz&&(ended||quiz.result)?null:caption}');
 });
 it('맞힌 뒤에는 완강을 한 번만 기록하고, 완료 창은 계속을 눌러야 열린다',()=>{
  const record=vi.fn();let hook:ReturnType<typeof useLessonCompletion>|undefined;
  const Harness=()=>{hook=useLessonCompletion(record);return null;};renderToStaticMarkup(<Harness/>);
  hook!.record();hook!.record();hook!.show();expect(record).toHaveBeenCalledTimes(1);
  expect(viewer).toContain("if(quiz.result==='correct'&&lastScene)completion.record()");
 });
});
