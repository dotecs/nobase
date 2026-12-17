import {existsSync,readFileSync,statSync} from 'node:fs';
import sharp from 'sharp';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {StudioViewer} from '@/components/studio/StudioViewer';
import {studioDemo} from '@/lib/learn/lessons/studio-demo';
import {lessonBackground} from './background';
import {lessonIdsBySubject} from './index';
import {professorRowsFixture} from './fixture';
import type {ProfessorsClient} from './personas';
import {professorBackgroundSchema,type ProfessorBackground} from './schema';

const seed=[...readFileSync('supabase/migrations/067_learn_professors.sql','utf8').matchAll(/^\('([a-z]+)','([a-z]+)',/gm)].map(match=>({id:match[1],subject:match[2]}));
const map=JSON.parse(readFileSync('docs/review/learn-professor-backgrounds-v1.json','utf8')) as {files:{professor:string;subject:string;field:keyof ProfessorBackground;source:string;url:string;output:string;bytes:number}[]};
/** 운영 DB에 넣을 값과 같은 모양(docs/review/learn-professor-backgrounds-v1.sql) */
const backgroundOf=(id:string):ProfessorBackground=>({light:`/learn/professors/${id}/bg-landscape-light-v1.webp`,dark:`/learn/professors/${id}/bg-landscape-dark-v1.webp`,portrait_light:`/learn/professors/${id}/bg-portrait-light-v1.webp`,portrait_dark:`/learn/professors/${id}/bg-portrait-dark-v1.webp`});

describe('professor background assets',()=>{
 it('maps exactly 32 sources to 32 distinct files, four per seeded professor',()=>{
  expect(seed).toHaveLength(8);
  expect(map.files).toHaveLength(32);
  expect(new Set(map.files.map(file=>file.url)).size).toBe(32);
  expect(new Set(map.files.map(file=>file.source)).size).toBe(32);
  for(const {id,subject} of seed){
   const mine=map.files.filter(file=>file.professor===id);
   expect(mine.every(file=>file.subject===subject),id).toBe(true);
   expect(Object.fromEntries(mine.map(file=>[file.field,file.url])),id).toEqual(backgroundOf(id));
   expect(mine.every(file=>file.source.startsWith(`0${seed.findIndex(row=>row.id===id)+1}-${id}-${subject}-`)),id).toBe(true);
  }
 });
 it('ships a decodable 16:9 / 9:16 webp under 300KB at every stored url',async()=>{
  for(const {id} of seed){
   const background=professorBackgroundSchema.parse(backgroundOf(id));
   for(const [field,url] of Object.entries(background)){
    const file='public'+url;
    expect(existsSync(file),url).toBe(true);
    expect(statSync(file).size,url).toBeLessThanOrEqual(300*1024);
    const meta=await sharp(file).metadata(),portrait=field.startsWith('portrait');
    expect({format:meta.format,width:meta.width,height:meta.height},url).toEqual({format:'webp',width:portrait?936:1664,height:portrait?1664:936});
   }
  }
 });
});

const clientOf=(rows:unknown[]|Error)=>({from:()=>({select:()=>({order:async()=>rows instanceof Error?{data:null,error:rows}:{data:rows,error:null}})})}) as unknown as ProfessorsClient;
describe('lessonBackground',()=>{
 const basic=lessonIdsBySubject().get('basic')![0],func=lessonIdsBySubject().get('func')![0];
 // 세린을 func 과목의 미등록 교수로 두어, 배경이 있어도 registered=false면 쓰지 않는지 본다.
 const rows=professorRowsFixture().map(row=>({...row,background:backgroundOf(row.id),...(row.id==='serin'?{subject_id:'func'}:{})}));
 it('follows the official lesson → subject → registered professor path',async()=>{
  expect(await lessonBackground(basic,clientOf(rows))).toEqual(backgroundOf('maren'));
 });
 it('gives nothing for an unregistered professor, a missing background, an unknown lesson or a failed read',async()=>{
  expect(await lessonBackground(func,clientOf(rows))).toBeUndefined();
  expect(await lessonBackground(basic,clientOf(professorRowsFixture()))).toBeUndefined();
  expect(await lessonBackground('no-such-lesson',clientOf(rows))).toBeUndefined();
  expect(await lessonBackground(basic,clientOf(new Error('down')))).toBeUndefined();
 });
});

describe('studio backdrop layer',()=>{
 const background=backgroundOf('maren');
 it('draws one picture behind the studio for the current theme, switching by screen orientation',()=>{
  const html=renderToStaticMarkup(<StudioViewer lesson={studioDemo} background={background}/>);
  expect(html.match(/data-studio-backdrop/g)).toHaveLength(1);
  expect(html).toContain('data-studio-backdrop="light"');
  expect(html).toContain(`<source media="(orientation: portrait)" srcSet="${background.portrait_light}"/>`);
  expect(html).toContain(`src="${background.light}"`);
  expect(html).not.toContain(background.dark);
  // 배경은 재생 영역(무대 상자) 안에만 깔린다 — 제목 바나 목록 뒤로 흘러나오지 않는다.
  expect(html.indexOf('data-studio-backdrop')).toBeGreaterThan(html.indexOf('data-player-area'));expect(html.indexOf('data-studio-backdrop')).toBeLessThan(html.indexOf('data-scene-title="overlay"'));
  const dark=renderToStaticMarkup(<StudioViewer lesson={studioDemo} background={background} initialTheme="dark"/>);
  expect(dark).toContain(`src="${background.dark}"`);
  expect(dark).toContain(`srcSet="${background.portrait_dark}"`);
  expect(dark).not.toContain(background.light);
 });
 it('uses only the landscape image in the 16:9 recording frame and keeps chrome=0 working',()=>{
  const html=renderToStaticMarkup(<StudioViewer lesson={studioDemo} background={background} frame chrome={false}/>);
  expect(html).toContain('data-frame="true"');expect(html).toContain('data-chrome="false"');
  expect(html).toContain(`src="${background.light}"`);
  expect(html).not.toContain('<source');
 });
 it('adds nothing when the lesson has no professor background',()=>{
  expect(renderToStaticMarkup(<StudioViewer lesson={studioDemo}/>)).not.toContain('data-studio-backdrop');
 });
 it('never takes pointer input and sits under every studio layer',()=>{
  const css=readFileSync('components/studio/studio.module.css','utf8');
  expect(css).toMatch(/\.backdrop \{[^}]*position:absolute;[^}]*z-index:-1;[^}]*pointer-events:none;/);
  expect(css).toMatch(/\.studio \{[^}]*position:fixed;[^}]*z-index:100;/);
 });
});
