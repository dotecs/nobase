import {expect,it} from 'vitest';
import {ABILITIES,abilityProblems,abilityRefs,abilityIconSrc} from './abilities';
import {MASTER,lessonStates} from './master';
import {buildAtlas} from './ability-atlas';
import links from '@/content/curricula/ability-links.json';
import {readFileSync} from 'node:fs';

it('짧은 이름은 1~14자와 앞뒤 공백을 검사하고 기존 값과 호환된다',()=>{
 for(const label of ['', ' 앞', '뒤 ', '가'.repeat(15)])expect(abilityProblems(ABILITIES.map((a,i)=>i===0?{...a,label}:a)).some(e=>e.includes('짧은 이름'))).toBe(true);
 for(const label of [undefined,'합성함수','가'.repeat(14)])expect(abilityProblems(ABILITIES.map((a,i)=>i===0?{...a,label}:a))).toEqual([]);
});
it('능력의 강의·개념·옛 번호를 역방향 조회한다',()=>{
 const refs=abilityRefs('a.basic.func.comp.01');
 expect(refs.lessons).toContain('rm-13');expect(refs.concepts).toContain('c.composite-notation');expect(refs.legacy).toContainEqual({source:'root-math',id:'13-1'});
 refs.lessons.length=0;expect(abilityRefs('a.basic.func.comp.01').lessons).toContain('rm-13');
 expect(abilityRefs('missing')).toEqual({lessons:[],concepts:[],legacy:[]});
});
it('아이콘은 알려진 능력과 manifest에 모두 있을 때만 경로를 반환한다',()=>{
 expect(abilityIconSrc(ABILITIES[0].id,new Set())).toBeNull();
 expect(abilityIconSrc(ABILITIES[0].id)).toBe('/learn/abilities/'+ABILITIES[0].id+'.webp');
 expect(abilityIconSrc(ABILITIES[0].id,new Set([ABILITIES[0].id]))).toBe('/learn/abilities/'+ABILITIES[0].id+'.webp');
 expect(abilityIconSrc('bad',new Set(['bad']))).toBeNull();
 expect(JSON.parse(readFileSync('content/curricula/ability-icons.json','utf8')).icons).toHaveLength(30);
});
it('도감은 9과목·980능력·연결된 95능력이며 단원 종합을 제외한다',()=>{
 const atlas=buildAtlas([]);
 expect(atlas.subjects.map(s=>s.id)).toEqual(MASTER.map(s=>s.id));expect(atlas.subjects).toHaveLength(9);
 expect(atlas.totals).toEqual({abilities:ABILITIES.length,taught:new Set(Object.values(links.lessons).flat()).size,icons:30});
 expect(atlas.totals.abilities).toBe(980);expect(atlas.totals.taught).toBe(95);
 expect(atlas.subjects.flatMap(s=>s.units.flatMap(u=>u.topics)).some(t=>t.title==='단원 종합')).toBe(false);
});
it('최신 초안과 기존 공개 판을 구분하고 DB에 없는 강의도 보존한다',()=>{
 const states=lessonStates([{id:'rm-13',version:1,title:'공개판',kind:'concept',status:'live'},{id:'rm-13',version:2,title:'새 제목',kind:'concept',status:'draft'}]);
 const atlas=buildAtlas(states,new Set([ABILITIES[0].id]));
 const all=atlas.subjects.flatMap(s=>s.units.flatMap(u=>u.topics.flatMap(t=>t.abilities)));
 expect(all.find(a=>a.id==='a.basic.func.comp.01')?.lessons.find(l=>l.id==='rm-13')).toEqual({id:'rm-13',title:'새 제목',kind:'concept',status:'draft',published:true});
 expect(all.flatMap(a=>a.lessons).find(l=>l.id==='rm-01')).toMatchObject({title:'rm-01',status:'missing',published:false});
 expect(atlas.totals.icons).toBe(1);
});
it('아이콘 스크립트는 능력 순서로 정렬하며 잘못된 이름을 거른다',async()=>{
 const {iconManifest}=await import('../../../scripts/ability-icons.mjs');
 const result=iconManifest([ABILITIES[1].id+'.webp','unknown.webp',ABILITIES[0].id+'.webp','README.md'],ABILITIES);
 expect(result.icons).toEqual([ABILITIES[0].id,ABILITIES[1].id]);expect(result.invalid).toEqual(['unknown.webp']);
});
