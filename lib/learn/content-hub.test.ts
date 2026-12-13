import {readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import {buildCatalog} from './lessons/master';
import {buildAtlas} from './lessons/ability-atlas';
import {hubSubjects,professorAssets,subjectCatalog} from './content-hub';
import type {ProfessorRow} from './professors/personas';

const row=(over:Partial<ProfessorRow>)=>({id:'maren',subject_id:'basic',sort:1,name:'마렌 토브',intro:'',registered:true,voice:null,background:null,music:null,portrait:null,persona:{},card_version:null,updated_at:'',updated_by:null,...over}) as ProfessorRow;
const lesson=(id:string,status='reviewed')=>({id,title:id,kind:'concept',version:1,status,published:status==='draft'?null:1});

it('marks an asset ready when the file ships in the repo or the registry holds it',()=>{
 const none=Object.fromEntries(professorAssets(row({})).map(a=>[a.key,a.ready]));
 expect(none).toEqual({cover:true,portrait:false,background:true,voice:false,introVoice:true,music:false});
 const full=professorAssets(row({id:'new-prof',music:{main:'/a.mp3'},portrait:{src:'/p.webp',width:4,height:5}}));
 expect(full.filter(a=>a.ready).map(a=>a.key)).toEqual(['portrait','music']);
});

it('summarises every master subject with its professor and lesson counts',()=>{
 const catalog=buildCatalog([]),atlas=buildAtlas([]);
 const hub=hubSubjects(catalog,atlas,[row({})]);
 expect(hub.map(s=>s.id)).toEqual(catalog.subjects.map(s=>s.id));
 const basic=hub.find(s=>s.id==='basic')!;
 expect(basic.professor).toMatchObject({id:'maren',name:'마렌 토브',cover:'/learn/professors/maren/cover-v1.webp'});
 expect(basic.assets).toHaveLength(6);
 expect(basic.lessons).toBe(0);
 expect(basic.abilities).toBeGreaterThan(0);
 const prob=hub.find(s=>s.id==='prob')!;
 expect(prob.professor).toBeNull();
 expect(prob.assets).toEqual([]);
});

it('counts a lesson once per subject and narrows the catalog to one subject',()=>{
 const topics=JSON.parse(readFileSync('content/curricula/lesson-topics.json','utf8')).lessons as Record<string,string[]>;
 const ids=Object.keys(topics).slice(0,5);
 const catalog=buildCatalog(ids.map((id,i)=>lesson(id,i===0?'draft':'reviewed')));
 const hub=hubSubjects(catalog,buildAtlas([]),[]);
 expect(hub.reduce((n,s)=>n+s.lessons,0)).toBeGreaterThanOrEqual(ids.length-catalog.unplaced.length);
 const first=hub.find(s=>s.lessons>0)!,own=subjectCatalog(catalog,first.id)!;
 expect(own.subjects.map(s=>s.id)).toEqual([first.id]);
 expect(own.totals.lessons).toBe(first.lessons);
 expect(own.totals.topics).toBe(first.topics);
 expect(subjectCatalog(catalog,'nope')).toBeNull();
});
