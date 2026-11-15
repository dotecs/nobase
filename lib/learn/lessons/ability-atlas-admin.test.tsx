import {expect,it,vi,beforeEach} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
const mocks=vi.hoisted(()=>({guard:vi.fn(async()=>({})),select:vi.fn(),error:null as unknown}));
const rows=[{id:'rm-01',version:1,title:'수 체계',kind:'concept',status:'reviewed'},{id:'rm-13',version:1,title:'합성함수',kind:'concept',status:'draft'}];
vi.mock('@/lib/learn/runtime',()=>({requireCoach:mocks.guard,runtimeError:(error:unknown)=>String(error)}));
vi.mock('@/lib/learn/lessons/data',()=>({lessonDb:()=>({from:()=>({select:(columns:string)=>{mocks.select(columns);return {order:()=>({order:async()=>({data:rows,error:mocks.error})})};}})})}));
vi.mock('next/navigation',()=>({useRouter:()=>({replace:vi.fn()})}));
import Page from '@/app/(admin)/admin/learn/abilities/page';
import {AbilityTile} from '@/app/(admin)/admin/learn/abilities/AbilityTile';
import {AbilityAtlas,AtlasResults} from '@/app/(admin)/admin/learn/abilities/AbilityAtlas';
import {AbilityDetail} from '@/app/(admin)/admin/learn/abilities/AbilityDetail';
import {findAtlasAbilities} from '@/app/(admin)/admin/learn/abilities/actions';
import {buildAtlas} from './ability-atlas';
import {atlasPageData,atlasHits,searchAtlas,filterAtlasSubject,type AtlasView} from './ability-atlas-view';
import {lessonStates} from './master';
const atlas=buildAtlas(lessonStates(rows));
const all=atlas.subjects.flatMap(s=>s.units.flatMap(u=>u.topics.flatMap(t=>t.abilities)));
beforeEach(()=>{mocks.guard.mockReset().mockResolvedValue({});mocks.select.mockClear();mocks.error=null;});
it('기본 과목만 렌더하며 합계·과목 탭·권한 검사·읽기 조회를 제공한다',async()=>{
 const html=renderToStaticMarkup(await Page({searchParams:Promise.resolve({})}));
 expect(mocks.guard).toHaveBeenCalledOnce();expect(mocks.select).toHaveBeenCalledWith('id,version,title,kind,status');
 expect(html.match(/data-ability-id=/g)).toHaveLength(atlas.subjects[0].totals.abilities);
 expect(html).toContain('능력 980');expect(html).toContain('강의 있음 95');expect(html).toContain('아이콘 30');
 expect(html.match(/<img /g)).toHaveLength(30);expect(html).not.toContain('단원 종합');expect(html).toContain('aria-current="page"');
 const data=atlasPageData(atlas,'unknown');expect(data.subject.id).toBe('basic');expect(data.subjects).toHaveLength(9);
 expect(Object.keys(data.index[0]).sort()).toEqual(['id','label','subject','text']);
});
it('이미지 타일은 프레임 없는 lazy img이며 나머지는 순번 자리 표시다',()=>{
 const ability=all[0];const image=renderToStaticMarkup(<AbilityTile ability={{...ability,icon:'/learn/abilities/'+ability.id+'.webp'}}/>);
 expect(image).toContain('<img');expect(image).toContain('loading="lazy"');expect(image).toContain('decoding="async"');expect(image).not.toContain('data-placeholder');
 expect(renderToStaticMarkup(<AbilityTile ability={{...ability,icon:null}}/>)).toContain('data-placeholder="true"');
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
 expect(atlas.subjects.reduce((sum,s)=>sum+filterAtlasSubject(s,'taught').units.flatMap(u=>u.topics.flatMap(t=>t.abilities)).length,0)).toBe(95);
});
it('권한 실패 때 DB 조회를 하지 않고 조회 오류를 안내한다',async()=>{
 mocks.guard.mockRejectedValueOnce(new Error('관리자만 이용할 수 있습니다.'));
 expect(renderToStaticMarkup(await Page({searchParams:Promise.resolve({})}))).toContain('관리자만 이용할 수 있습니다.');expect(mocks.select).not.toHaveBeenCalled();
 mocks.error=new Error('조회 실패');expect(renderToStaticMarkup(await Page({searchParams:Promise.resolve({})}))).toContain('role="alert"');
});

it('다른 과목의 능력 직접 주소는 과목을 맞추고 상세 전문과 경로를 표시한다',async()=>{
 const data=atlasPageData(atlas,'basic','a.quad.ineq.04');expect(data.subject.id).toBe('func');expect(data.activeId).toBe('a.quad.ineq.04');
 expect(atlasPageData(atlas,'basic','bad').activeId).toBeNull();
 const html=renderToStaticMarkup(await Page({searchParams:Promise.resolve({a:'a.quad.ineq.04'})}));
 expect(html).toContain('<dialog');expect(html).toContain('a.quad.ineq.04');expect(html).toContain('기본 함수');expect(html).toContain('이차부등식');
 expect(html).toContain('?draft=1');expect(html).toContain('target="_blank"');expect(html).toContain('rel="noopener noreferrer"');
});
it('상세에는 수식·강의·개념·옛 번호와 복사할 파일 이름이 보인다',()=>{
 const hit=atlasHits(atlas).find(h=>h.ability.id==='a.basic.func.comp.01')!;
 const html=renderToStaticMarkup(<AbilityDetail hit={hit} previous={null} next="a.basic.func.comp.02" onMove={()=>{}} onClose={()=>{}}/>);
 expect(html).toContain('class="katex"');expect(html).toContain('합성함수');expect(html).toContain('c.composite-notation');expect(html).toContain('root-math 13-1');expect(html).toContain('a.basic.func.comp.01.webp');
 const empty=atlasHits(atlas).find(h=>!h.ability.lessons.length&&!h.ability.concepts.length&&!h.ability.legacy.length)!;
 const blank=renderToStaticMarkup(<AbilityDetail hit={empty} previous={null} next={null} onMove={()=>{}} onClose={()=>{}}/>);
 expect(blank).toContain('이 능력을 다루는 강의가 아직 없습니다.');expect(blank).not.toContain('<h3>개념');expect(blank).not.toContain('<h3>옛 번호');
});
it('전 과목 검색은 공백·대소문자를 정규화하고 과목별 경로와 200건 상한을 표시한다',()=>{
 const result=searchAtlas(atlas,' 덧셈정리 ','all');expect(result.total).toBeGreaterThan(1);expect(new Set(result.items.map(h=>h.subject.id)).size).toBeGreaterThan(1);
 const html=renderToStaticMarkup(<AtlasResults result={result} query="덧셈정리" selected={null} onSelect={()=>{}}/>);
 expect(html).toContain('덧셈정리');expect(html).toContain('기본 함수');expect(html).toContain('확률과 통계');
 expect(searchAtlas(atlas,'A.BASIC.FUNC.COMP.01','all').items[0].ability.id).toBe('a.basic.func.comp.01');
 const large=searchAtlas(atlas,'수 있다','all');expect(large.total).toBe(980);expect(large.items).toHaveLength(200);
 expect(renderToStaticMarkup(<AtlasResults result={large} query="수 있다" selected={null} onSelect={()=>{}}/>)).toContain('더 좁혀서 찾아 주세요.');
 const none=searchAtlas(atlas,'존재하지않는검색','all');expect(renderToStaticMarkup(<AtlasResults result={none} query="없음" selected={null} onSelect={()=>{}}/>)).toContain('찾는 능력이 없습니다.');
 expect(searchAtlas(atlas,'수 있다','taught').total).toBe(95);
});
it('검색 서버 액션도 권한을 검사하고 읽기만 수행한다',async()=>{
 const result=await findAtlasAbilities('덧셈정리','all');expect(result.result?.total).toBeGreaterThan(1);expect(mocks.guard).toHaveBeenCalledOnce();
 mocks.select.mockClear();mocks.guard.mockRejectedValueOnce(new Error('관리자 로그인이 필요합니다.'));
 expect((await findAtlasAbilities('수 있다','all')).error).toContain('관리자 로그인이 필요합니다.');expect(mocks.select).not.toHaveBeenCalled();
});

it('수식이 든 능력은 원문 수식을 툴팁·읽기용 이름에 그대로 내보내지 않는다',()=>{
 const math=renderToStaticMarkup(<AbilityTile ability={all.find(a=>a.id==='a.basic.func.comp.01')!}/>);
 expect(math).not.toContain('title="$');expect(math).not.toMatch(/aria-label="[^"]*$/);
 const plain=all.find(a=>!a.text.includes('$'))!;
 expect(renderToStaticMarkup(<AbilityTile ability={plain}/>)).toContain('title="'+plain.text+'"');
});
it('주소로 연 능력은 처음부터 상세가 열려 있고, 없는 능력이면 열리지 않는다',()=>{
 const data=atlasPageData(atlas,'func','a.quad.ineq.04');
 expect(renderToStaticMarkup(<AbilityAtlas {...data} view="all"/>)).toContain('<dialog');
 expect(renderToStaticMarkup(<AbilityAtlas {...atlasPageData(atlas,'func')} view="all"/>)).not.toContain('<dialog');
});

it('시범 아이콘 30개는 label·상세 이미지로 렌더되고 아이콘 없음 보기에서 빠진다',()=>{
 const pilot=all.filter(a=>a.icon);expect(pilot).toHaveLength(30);
 const noIcons=filterAtlasSubject(atlas.subjects[0],'noicon').units.flatMap(u=>u.topics.flatMap(t=>t.abilities));
 for(const ability of pilot){
  expect(ability.label).toBeTruthy();expect(ability.label!.length).toBeLessThanOrEqual(14);
  expect(renderToStaticMarkup(<AbilityTile ability={ability}/>)).toContain('aria-label="'+ability.label+'"');
  expect(noIcons.some(a=>a.id===ability.id)).toBe(false);
  const hit=atlasHits(atlas).find(h=>h.ability.id===ability.id)!;
  const detail=renderToStaticMarkup(<AbilityDetail hit={hit} previous={null} next={null} onMove={()=>{}} onClose={()=>{}}/>);
  expect(detail).toContain('src="'+ability.icon+'"');
 }
});
