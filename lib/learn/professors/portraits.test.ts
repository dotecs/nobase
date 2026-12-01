import {existsSync,readFileSync,statSync} from 'node:fs';
import sharp from 'sharp';
import {expect,it} from 'vitest';
import {professorRowSchema} from './personas';
import {professorRowsFixture} from './fixture';
import {professorPortraitSchema} from './schema';

const seedIds=[...readFileSync('supabase/migrations/067_learn_professors.sql','utf8').matchAll(/^\('([a-z]+)','([a-z]+)',/gm)].map(match=>match[1]);
/** 069 적용 뒤 운영 DB의 8행에 넣은 값과 같은 모양 */
const portraitOf=(id:string)=>({src:`/learn/professors/${id}/portrait-v1.webp`,width:640,height:800});

it('adds only a nullable portrait column in 069',()=>{
 const sql=readFileSync('supabase/migrations/069_learn_professor_portrait.sql','utf8'),executable=sql.replace(/--[^\n]*/g,'').trim();
 expect(executable).toBe('ALTER TABLE public.learn_professors ADD COLUMN IF NOT EXISTS portrait jsonb;');
 expect(sql).toMatch(/적용 여부: (미적용|적용됨)/);
 expect(sql).toContain('-- ROLLBACK:');
});

it('reads the portrait column and treats a missing one as none',()=>{
 const row=professorRowsFixture()[0],withoutColumn:Partial<typeof row>={...row};delete withoutColumn.portrait;
 expect(professorRowSchema.parse(withoutColumn).portrait).toBeNull();
 expect(professorRowSchema.parse(row).portrait).toBeNull();
 expect(professorRowSchema.parse({...row,portrait:portraitOf('maren')}).portrait).toEqual(portraitOf('maren'));
 expect(professorRowSchema.safeParse({...row,portrait:{src:'/outputs/x.png',width:640,height:800}}).success).toBe(false);
});

it('ships a small 4:5 webp for every seeded professor at the stored path',async()=>{
 expect(seedIds).toHaveLength(8);
 for(const id of seedIds){
  const p=professorPortraitSchema.parse(portraitOf(id)),file='public'+p.src;
  expect(existsSync(file),id).toBe(true);
  expect(statSync(file).size,id).toBeLessThanOrEqual(90*1024);
  const meta=await sharp(file).metadata();
  expect({format:meta.format,width:meta.width,height:meta.height},id).toEqual({format:'webp',width:p.width,height:p.height});
 }
});
