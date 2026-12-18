import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it,vi} from 'vitest';
import {ConceptTrace} from '@/components/learn/lesson/ConceptTrace';
import type {ConceptEdge,ConceptNode} from './types';

const node=(id:string,name:string,options:string[]|null):ConceptNode=>({id,pack_id:'p',ability_id:null,name,one_line:name+' 설명',check_question:options?{stem_md:name+' 문제',options:options.map((text_md,i)=>({id:id+i,text_md})),correct:id+'0'}:null,lesson_id:null,created_at:''});
const nodes=[node('a','유리수',['가','나','다']),node('b','정수',['라','마']),node('c','자연수',null)];
const edges:ConceptEdge[]=[{source_id:'b',target_id:'a',type:'prerequisite'},{source_id:'c',target_id:'b',type:'prerequisite'}];
const render=(start:string)=>renderToStaticMarkup(<ConceptTrace start={start} nodes={nodes} edges={edges} onEvent={vi.fn()} onClose={vi.fn()}/>);

describe('개념 되짚기 대화 상자',()=>{
 it('단계와 보기는 받은 개념에서 그대로 만든다',()=>{
  const html=render('a');
  expect(html).toContain('<dialog');expect(html).toContain('개념 되짚기');
  expect(html.match(/<li /g)).toHaveLength(3);
  for(const name of ['유리수','정수','자연수'])expect(html).toContain(name);
  expect(html.match(/aria-pressed="false"/g)).toHaveLength(3);
  expect(html).toContain('aria-current="step"');
  expect(html).toMatch(/aria-disabled="true"[^>]*>선택 확인/);
  expect(html).toContain('아직 모르겠어요');
 });
 it('문항이 없는 개념은 설명할 수 있는지 묻는다',()=>{
  const html=render('c');
  expect(html).toContain('설명할 수 있나요?');expect(html).toContain('설명할 수 있어요');expect(html).not.toContain('aria-pressed');
 });
 it('확인 자료가 없으면 돌아가는 버튼만 둔다',()=>{
  const html=render('없음');
  expect(html).toContain('확인 자료가 아직 준비되지 않았습니다');expect(html).toContain('문제로 돌아가기');expect(html).not.toContain('<ol');
 });
 it('보기를 고르는 것만으로는 답을 내지 않는다',()=>{
  const source=readFileSync('components/learn/lesson/ConceptTrace.tsx','utf8');
  expect(source).toContain('onClick={()=>setPick(option.id)}');
  expect(source.match(/onEvent\(/g)).toHaveLength(2);
  expect(source).toContain('SETTLE_MS');
 });
 it('색은 강의 화면의 토큰만 쓴다',()=>{
  const css=readFileSync('components/learn/lesson/trace.module.css','utf8');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
 });
});
