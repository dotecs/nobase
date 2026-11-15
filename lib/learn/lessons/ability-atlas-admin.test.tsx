import {expect,it,vi,beforeEach} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
const mocks=vi.hoisted(()=>({guard:vi.fn(async()=>({})),select:vi.fn(),error:null as unknown}));
const rows=[{id:'rm-01',version:1,title:'수 체계',kind:'concept',status:'reviewed'},{id:'rm-13',version:1,title:'합성함수',kind:'concept',status:'draft'}];
vi.mock('@/lib/learn/runtime',()=>({requireCoach:mocks.guard,runtimeError:(error:unknown)=>String(error)}));
vi.mock('@/lib/learn/lessons/data',()=>({lessonDb:()=>({from:()=>({select:(columns:string)=>{mocks.select(columns);return {order:()=>({order:async()=>({data:rows,error:mocks.error})})};}})})}));
vi.mock('next/navigation',()=>({useRouter:()=>({replace:vi.fn()})}));
import Page from '@/app/(admin)/admin/learn/abilities/page';
import {AbilityTile} from '@/app/(admin)/admin/learn/abilities/AbilityTile';
import {AbilityAtlas} from '@/app/(admin)/admin/learn/abilities/AbilityAtlas';
import {buildAtlas} from './ability-atlas';
import {atlasPageData,filterAtlasSubject,type AtlasView} from './ability-atlas-view';
import {lessonStates} from './master';
const atlas=buildAtlas(lessonStates(rows));
const all=atlas.subjects.flatMap(s=>s.units.flatMap(u=>u.topics.flatMap(t=>t.abilities)));
beforeEach(()=>{mocks.guard.mockReset().mockResolvedValue({});mocks.select.mockClear();mocks.error=null;});
it('기본 과목만 렌더하며 합계·과목 탭·권한 검사·읽기 조회를 제공한다',async()=>{
 const html=renderToStaticMarkup(await Page({searchParams:Promise.resolve({})}));
 expect(mocks.guard).toHaveBeenCalledOnce();expect(mocks.select).toHaveBeenCalledWith('id,version,title,kind,status');
 expect(html.match(/data-ability-id=/g)).toHaveLength(atlas.subjects[0].totals.abilities);
 expect(html).toContain('능력 933');expect(html).toContain('강의 있음 78');expect(html).toContain('아이콘 0');
 expect(html).not.toContain('<img');expect(html).not.toContain('단원 종합');expect(html).toContain('aria-current="page"');
 const data=atlasPageData(atlas,'unknown');expect(data.subject.id).toBe('basic');expect(data.subjects).toHaveLength(9);
 expect(Object.keys(data.index[0]).sort()).toEqual(['id','label','subject','text']);
});
it('이미지 타일은 프레임 없는 lazy img이며 나머지는 순번 자리 표시다',()=>{
 const ability=all[0];const image=renderToStaticMarkup(<AbilityTile ability={{...ability,icon:'/learn/abilities/'+ability.id+'.webp'}}/>);
 expect(image).toContain('<img');expect(image).toContain('loading="lazy"');expect(image).toContain('decoding="async"');expect(image).not.toContain('data-placeholder');
 expect(renderToStaticMarkup(<AbilityTile ability={ability}/>)).toContain('data-placeholder="true"');
});
it('상태 점은 공개·초안·없음을 구분하고 수식과 label을 렌더한다',()=>{
 const published=renderToStaticMarkup(<AbilityTile ability={all.find(a=>a.lessons.some(l=>l.published))!}/>);
 const draft=renderToStaticMarkup(<AbilityTile ability={all.find(a=>a.id==='a.basic.func.comp.01')!} selected/>);
 const absent=renderToStaticMarkup(<AbilityTile ability={all.find(a=>!a.lessons.length)!}/>);
 expect(published).toContain('강의 공개됨');expect(published).toContain('data-published="true"');
 expect(draft).toContain('강의 초안');expect(draft).toContain('data-published="false"');expect(draft).toContain('class="katex"');expect(draft).toContain('aria-pressed="true"');
 expect(absent).not.toContain('data-published');
 expect(renderToStaticMarkup(<AbilityTile ability={{...all[0],label:'짧은 이름'}}/>)).toContain('aria-label="짧은 이름"');
});
it.each(['all','taught','untaught','noicon'] as AtlasView[])('%s 보기에서 타일 수와 비어 있는 단원·주제를 맞춘다',view=>{
 const data=atlasPageData(atlas),filtered=filterAtlasSubject(data.subject,view);
 const html=renderToStaticMarkup(<AbilityAtlas {...data} view={view} activeId={null}/>);
 expect(html.match(/data-ability-id=/g)?.length??0).toBe(filtered.units.flatMap(u=>u.topics.flatMap(t=>t.abilities)).length);
 expect(filtered.units.every(u=>u.topics.length&&u.topics.every(t=>t.abilities.length))).toBe(true);
 expect(atlas.subjects.reduce((sum,s)=>sum+filterAtlasSubject(s,'taught').units.flatMap(u=>u.topics.flatMap(t=>t.abilities)).length,0)).toBe(78);
});
it('권한 실패 때 DB 조회를 하지 않고 조회 오류를 안내한다',async()=>{
 mocks.guard.mockRejectedValueOnce(new Error('관리자만 이용할 수 있습니다.'));
 expect(renderToStaticMarkup(await Page({searchParams:Promise.resolve({})}))).toContain('관리자만 이용할 수 있습니다.');expect(mocks.select).not.toHaveBeenCalled();
 mocks.error=new Error('조회 실패');expect(renderToStaticMarkup(await Page({searchParams:Promise.resolve({})}))).toContain('role="alert"');
});
