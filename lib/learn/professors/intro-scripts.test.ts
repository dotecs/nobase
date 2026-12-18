import {expect,it} from 'vitest';
import {introScript,introScriptPlain} from './intro-scripts';
import {SHIPPED_PROFESSOR_IDS} from './assets';
import {VOICE_SAMPLE_MAX,VOICE_SAMPLE_MIN,voiceSample} from './voice-design';

it('gives every shipped professor a lecture intro script that opens softly and names the subject',()=>{
 const seen=new Set<string>();
 for(const id of SHIPPED_PROFESSOR_IDS){
  const text=introScript(id)!;expect(text,id).toBeDefined();
  if(id!=='maren')expect(text,id).toMatch(/^\[soft inhale\] \[[a-z, ]+\] 안녕하(세요|십니까), 여러분\. \[pause\] [가-힣 ]+(을|를) 맡은, [가-힣]+ [가-힣]+(입니다|이에요|예요)\./);
  expect(text.split('\n\n').length,id).toBe(5);if(id!=='maren')expect(text,id).toContain('이 과목에서는');
  if(id!=='maren')expect(text.split('\n\n')[1],id).toMatch(/^\[(gently|warmly|evenly|calmly)\] /);
  expect(text.length,id).toBeGreaterThanOrEqual(VOICE_SAMPLE_MIN);expect(text.length,id).toBeLessThanOrEqual(VOICE_SAMPLE_MAX);
  expect(text,id).not.toMatch(/합격|성적|점수/);
  expect(introScriptPlain(id),id).not.toMatch(/[\[\]]/);expect(introScriptPlain(id)!.startsWith(id==='maren'?'허허허허!':'안녕하'),id).toBe(true);
  expect(seen.has(text)).toBe(false);seen.add(text);
  expect(voiceSample({id,signature_line:'',self_correction:'',humor:[],relations:[],wrong_answers:[]}),id).toBe(text);
 }
 expect(introScript('nobody')).toBeUndefined();
});
it('keeps Maren in the warm, informal speech of an old teacher, without polite endings',()=>{
 const text=introScriptPlain('maren')!;
 expect(text).toContain('허허허');expect(text).toMatch(/단다|구나|게다/);
 expect(text).not.toMatch(/(어요|아요|예요|이에요|습니다|입니다|세요)[.?!…]/);
});
