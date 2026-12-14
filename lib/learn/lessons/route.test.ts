import {describe,it,expect} from 'vitest';
import {planLessonRoute,routeLessonAbilities,routeNext,standardStates,routeAbilityLabel,ROUTE_CARD_LIMIT} from './route';
import {ABILITY_CATALOG} from '../ability-relations';
import {lessonAbilityIds} from './abilities';
import type {AbilityState} from '../types';

const lessons=['rm-01','rm-02','rm-03','rm-04','rm-05','rm-06','rm-07','rm-08'].map(id=>({id,title:id+' 강의',available:true}));
const all=(id:string,state:AbilityState)=>Object.fromEntries(lessonAbilityIds(id).map(ability=>[ability,state]));
const ids=(route:ReturnType<typeof planLessonRoute>)=>route.cards.map(card=>card.lessonId);

describe('지금 필요한 강의',()=>{
  it('이미 할 수 있는 능력의 강의는 추천에서 빼고 따로 알려 준다',()=>{
    const route=planLessonRoute({lessonId:'rm-01',lessons,states:all('rm-02','verified'),relations:[]});
    expect(ids(route)).not.toContain('rm-02');expect(route.skipped).toEqual([{lessonId:'rm-02',title:'rm-02 강의'}]);
    expect(route.cards[0].lessonId).toBe('rm-03');expect(route.personal).toBe(true);
  });
  it('막힌 능력의 강의를 맨 위로 올리고 이유를 말한다 — 이미 본 강의여도',()=>{
    const repair=lessonAbilityIds('rm-02')[0];
    const route=planLessonRoute({lessonId:'rm-05',lessons,completed:['rm-01','rm-02','rm-03','rm-04'],states:{[repair]:'needs_repair'},relations:[]});
    expect(route.cards[0]).toMatchObject({lessonId:'rm-02',reason:{kind:'repair'}});expect(route.cards[0].reason.text).toContain('막혔던 곳');
    expect(ids(route)).not.toContain('rm-05');expect(ids(route)).not.toContain('rm-01');
  });
  it('막힌 능력의 선수 능력을 먼저 세운다',()=>{
    const pre=lessonAbilityIds('rm-01')[0],repair=lessonAbilityIds('rm-03')[0];
    const route=planLessonRoute({lessonId:'rm-05',lessons,states:{[repair]:'needs_repair'},relations:[{id:'p',from:pre,to:repair,kind:'prerequisite',reason:'',basis:'content-authored'}]});
    expect(ids(route).slice(0,2)).toEqual(['rm-01','rm-03']);expect(route.cards.every(card=>card.reason.kind==='repair'||ids(route).indexOf(card.lessonId)>1)).toBe(true);
  });
  it('방금 배운 능력에 바로 이어지는 강의를 차례보다 앞세운다',()=>{
    const from=lessonAbilityIds('rm-01')[0],to=lessonAbilityIds('rm-07')[0];
    const route=planLessonRoute({lessonId:'rm-01',lessons,relations:[{id:'n',from,to,kind:'prerequisite',reason:'',basis:'content-authored'}]});
    expect(route.cards[0]).toMatchObject({lessonId:'rm-07',reason:{kind:'next'}});expect(route.cards[0].reason.text).toContain('바로 이어져요');
  });
  it('판정 자료가 없으면 지금 강의 뒤의 안 본 강의로 채우고 개인별이 아님을 알린다',()=>{
    const route=planLessonRoute({lessonId:'rm-03',lessons,completed:['rm-04'],relations:[]});
    expect(route.personal).toBe(false);expect(ids(route)).toEqual(['rm-05','rm-06','rm-07','rm-08']);expect(route.cards).toHaveLength(ROUTE_CARD_LIMIT);
    expect(route.cards.every(card=>card.abilities.length>0&&card.reason.text.length>0)).toBe(true);
  });
  it('이 강의로 얻는 능력에 내 상태를 붙인다',()=>{
    const [a,b,c]=lessonAbilityIds('rm-01');
    const route=planLessonRoute({lessonId:'rm-01',lessons,states:{[a]:'verified',[b]:'needs_repair'},relations:[]});
    expect(route.gains.find(g=>g.id===a)?.state).toBe('done');expect(route.gains.find(g=>g.id===b)?.state).toBe('repair');expect(route.gains.find(g=>g.id===c)?.state).toBe('new');
    expect(route.gains.length).toBeLessThanOrEqual(5);
  });
  it('들을 수 없는 강의는 첫 추천이 되지 않고, 다음 강의는 들을 수 있는 첫 추천이다',()=>{
    const locked=lessons.map(lesson=>lesson.id==='rm-02'?{...lesson,available:false}:lesson);
    const route=planLessonRoute({lessonId:'rm-01',lessons:locked,relations:[]});
    expect(route.cards[0].lessonId).toBe('rm-03');
    expect(routeNext(route,'draft=1')).toMatchObject({lessonId:'rm-03',href:'/learn/lesson/rm-03?autoplay=1&draft=1'});
    expect(routeNext(undefined)).toBeUndefined();
  });
  it('같은 입력이면 같은 추천이 나온다',()=>{
    const input={lessonId:'rm-02',lessons,states:all('rm-04','retained'),completed:['rm-01']};
    expect(planLessonRoute(input)).toEqual(planLessonRoute(input));
  });
  it('연결표가 없는 강의는 소단원의 능력으로 대신한다',()=>{
    expect(routeLessonAbilities('rm-01')).toEqual(lessonAbilityIds('rm-01'));
    expect(routeLessonAbilities('basic-01-05').length).toBeGreaterThan(0);expect(routeLessonAbilities('없는-강의')).toEqual([]);
  });
});

describe('능력 이름',()=>{
  it('짧은 이름이 없으면 끊긴 앞부분 대신 문장 전체를 쓴다',()=>{
    for(const ability of ABILITY_CATALOG){const name=routeAbilityLabel(ability.id);expect(name).not.toMatch(/[을를] ?구$|풀 ?$|읽을 ?$/);expect(name.endsWith('.')).toBe(false);}
    expect(routeAbilityLabel('a.basic.number.01')).toBe('수의 포함 관계');
  });
});

describe('옛 능력 번호의 상태',()=>{
  it('표준 능력으로 옮기고 겹치면 더 조심스러운 상태를 쓴다',()=>{
    const map:Record<string,string[]>={'01-1':['a.x.01','a.x.02'],'01-2':['a.x.02']};
    expect(standardStates([{ability_id:'01-1',state:'verified'},{ability_id:'01-2',state:'needs_repair'},{ability_id:'a.y.01',state:'retained'}],id=>map[id]??[])).toEqual({'a.x.01':'verified','a.x.02':'needs_repair','a.y.01':'retained'});
  });
});
