import {existsSync,readFileSync,statSync} from 'node:fs';
import sharp from 'sharp';
import {renderToStaticMarkup} from 'react-dom/server';
import {expect,it,vi} from 'vitest';
vi.mock('@/app/(admin)/admin/learn/professors/actions',()=>({savePersona:vi.fn(),saveVoice:vi.fn()}));
import {ProfessorsAdmin} from '@/app/(admin)/admin/learn/professors/ProfessorsAdmin';
import {SHIPPED_PROFESSOR_IDS,professorCover,shippedBackground} from './assets';
import {rowToPersona} from './personas';
import {professorRowsFixture} from './fixture';
import {professorBackgroundSchema} from './schema';

const seed=[...readFileSync('supabase/migrations/067_learn_professors.sql','utf8').matchAll(/^\('([a-z]+)','([a-z]+)',/gm)].map(match=>({id:match[1],subject:match[2]}));
const covers=JSON.parse(readFileSync('docs/review/learn-professor-covers-v1.json','utf8')) as {files:{professor:string;subject:string;source:string;url:string}[]};

it('ships assets for exactly the seeded professors',()=>{
 expect([...SHIPPED_PROFESSOR_IDS]).toEqual(seed.map(row=>row.id));
 expect(professorCover('nobody')).toBeUndefined();
 expect(shippedBackground('nobody')).toBeUndefined();
});

it('maps the eight chosen cover sources to one 16:9 webp each, under 300KB',async()=>{
 expect(covers.files.map(file=>file.source)).toEqual(['01-maren-basic-cover-v7.png','02-rio-func-cover-v3.png','03-ordin-alggeo-cover-v1.png','04-serin-diff-cover-v1.png','05-isol-integ-cover-v1.png','06-teo-linalg-cover-v7.png','07-nadia-multi-cover-v2.png','08-kael-engmath-cover-v1.png']);
 for(const {id,subject} of seed){
  const cover=professorCover(id)!,record=covers.files.find(file=>file.professor===id)!;
  expect(record.subject,id).toBe(subject);
  expect(record.url,id).toBe(cover.src);
  const file='public'+cover.src;
  expect(statSync(file).size,id).toBeLessThanOrEqual(300*1024);
  const meta=await sharp(file).metadata();
  expect({format:meta.format,width:meta.width,height:meta.height},id).toEqual({format:'webp',width:cover.width,height:cover.height});
  for(const url of Object.values(professorBackgroundSchema.parse(shippedBackground(id))))expect(existsSync('public'+url),url).toBe(true);
 }
});

it('shows the chosen professor cover with an HTML title and classroom preview links in the admin view',()=>{
 const rows=professorRowsFixture(),status=Object.fromEntries(rows.map(r=>[r.id,{voice:null,background:false,music:false,lessons:0,updatedAt:r.updated_at,cardVersion:r.card_version,portrait:null}]));
 const html=renderToStaticMarkup(<ProfessorsAdmin professors={rows.map(rowToPersona)} subjects={{basic:'기초 수학',diff:'미분법'}} status={status} unassigned={[]} initial="serin"/>);
 expect(html).toContain(encodeURIComponent('/learn/professors/serin/cover-v1.webp'));
 expect(html).not.toContain(encodeURIComponent('/learn/professors/maren/cover-v1.webp'));
 expect(html).toMatch(/<img alt=""[^>]*cover-v1\.webp/);
 expect(html).toContain('<figcaption');expect(html).toContain('세린 아르크 교수');
 expect(html).toContain('href="/admin/learn/professors/preview?p=serin&amp;theme=light"');
 expect(html).toContain('href="/admin/learn/professors/preview?p=serin&amp;theme=dark"');
 expect(html).toContain('미등록 교수라 실제 강의에는 나오지 않습니다.');
});
