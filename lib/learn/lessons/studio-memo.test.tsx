import {describe,it,expect} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {readFileSync} from 'node:fs';
import {chalkAt,type ChalkSpace} from './chalk';
import {chalkSchema} from './chalk-schema';
import {styleWarnings} from './style-lint';
import {memoLines,memoFit,MEMO_LINE_MAX} from '@/components/studio/chalk/memo-lines';
import {arrowHeadPoints} from '@/components/studio/chalk/ArrowHead';
import {ChalkLayer} from '@/components/studio/ChalkLayer';
import {MemoConceptContext} from '@/components/studio/chalk/MemoContext';

const space:ChalkSpace={x:[0,1],y:[0,1],sx:x=>x*1200,sy:y=>y*700,target:()=>null};
const memo=(extra:Record<string,unknown>)=>chalkAt(chalkSchema.parse({type:'handwrite',position:{x:.3,y:.4},...extra}) as never,0,900,'m')!;
const render=(extra:Record<string,unknown>,open?:(id:string)=>void)=>renderToStaticMarkup(<MemoConceptContext.Provider value={open}><svg><ChalkLayer marks={[memo(extra)]} space={space}/></svg></MemoConceptContext.Provider>);
const sceneWith=(text:string)=>({id:'s1',stage:{type:'board'},narration:[{id:'s1-1',text:'설명',cue:{actions:[{type:'handwrite',text}]}}]});

describe('손글씨 줄',()=>{
  it('원고의 한 줄(22자 이내)은 꺾지 않는 줄로, 더 긴 줄만 꺾이는 줄로 나눈다',()=>{
    const ok='가'.repeat(MEMO_LINE_MAX),long='가'.repeat(MEMO_LINE_MAX+1);
    expect(memoLines(ok+'\n'+long)).toEqual([{kind:'line',text:ok,keep:true},{kind:'line',text:long,keep:false}]);
    const html=render({text:ok+'\n'+long});
    expect(html.match(/data-keep="true"/g)).toHaveLength(1);expect(html.match(/data-keep="false"/g)).toHaveLength(1);
    const css=readFileSync('components/studio/chalk.module.css','utf8');
    expect(css).toContain('.memoLine { display:block; white-space:nowrap; }');expect(css).toContain('word-break:keep-all');expect(css).not.toContain('overflow-wrap:anywhere');
  });
  it('폭이 모자라면 꺾지 않고 글자를 줄이되 60% 아래로는 줄이지 않는다',()=>{
    expect(memoFit(400,600)).toBe(1);expect(memoFit(600,480)).toBeCloseTo(.8);expect(memoFit(2000,480)).toBe(.6);expect(memoFit(0,480)).toBe(1);
  });
  it('수식 손글씨는 한 줄로 둔다',()=>{const html=render({tex:'x^2+1'});expect(html).toContain('katex');expect(html).toContain('data-keep="true"');});
});

describe('강의 참조',()=>{
  it('"개념 →" 줄과 다음 줄을 한 덩이로 묶는다',()=>{
    expect(memoLines('개념 →\n15강 함수의 관계식과 그래프\n꼭 기억')).toEqual([{kind:'reference',lead:'개념 →',title:'15강 함수의 관계식과 그래프'},{kind:'line',text:'꼭 기억',keep:true}]);
    expect(memoLines('개념 →')).toEqual([{kind:'line',text:'개념 →',keep:true}]);
    const html=render({text:'개념 →\n15강 함수의 관계식과 그래프'});
    expect(html).toContain('data-memo-reference');expect(html).toContain('15강 함수의 관계식과 그래프');
  });
  it('참조가 "개념 →" 다음 줄에 혼자 있지 않으면 경고한다',()=>{
    const codes=(text:string)=>styleWarnings(sceneWith(text) as never).filter(w=>w.includes('memo-ref-order'));
    expect(codes('개념 →\n{{강:rm-15|함수의 관계식과 그래프}}')).toHaveLength(0);
    expect(codes('→ {{강:rm-15|함수의 관계식과 그래프}}')).toHaveLength(1);
    expect(codes('개념 →\n{{강:rm-15|함수의 관계식과 그래프}} 참고')).toHaveLength(1);
    expect(codes('그냥 메모')).toHaveLength(0);
  });
});

describe('화살표 머리',()=>{
  it('두 날의 길이가 같다',()=>{
    for(const size of [6,12]){const [a,tip,b]=arrowHeadPoints({x:0,y:0},{x:100,y:0},size);expect(Math.hypot(a.x-tip.x,a.y-tip.y)).toBeCloseTo(size);expect(Math.hypot(b.x-tip.x,b.y-tip.y)).toBeCloseTo(size);}
  });
});

describe('개념 카드 연결',()=>{
  it('concept_id는 선택이고, 여는 길이 있을 때만 눌린다',()=>{
    expect(chalkSchema.safeParse({type:'handwrite',position:{x:0,y:0},text:'가'}).success).toBe(true);
    expect(render({text:'거리',concept_id:'c.abs'})).not.toContain('data-memo-concept');
    const html=render({text:'거리',concept_id:'c.abs'},()=>{});
    expect(html).toContain('data-memo-concept="c.abs"');expect(html).toContain('role="button"');
    expect(render({text:'거리'},()=>{})).not.toContain('data-memo-concept');
  });
});
