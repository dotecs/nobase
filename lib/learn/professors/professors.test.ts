import {it,expect,vi} from 'vitest';
import {registrySchema,type Professor} from './schema';
import {loadRegistry,professorById,professorForSubject,professorForLesson} from './index';
import {professorRowsFixture} from './fixture';
vi.mock('../../../content/curricula/lesson-topics.json',()=>({default:{lessons:{'rm-01':['basic.number'],'prob-test':['prob.first'],'mixed':['prob.first','basic.number'],empty:[],'func-test':['linear'],'frame-test':['basic.func.frame']}}}));
const maren:Professor={id:'maren',name:'마렌 토브',subject_ids:['basic'],intro:''};
const list=[maren];
function client(rows:unknown[]){return {from:()=>({select:()=>({order:async()=>({data:rows,error:null})})})} as never;}
it('finds the subject in the master list, not from the key prefix',()=>{expect(professorForLesson('frame-test',list)?.id).toBe('maren');expect(professorForLesson('func-test',list)).toBeUndefined();});
it('uses the first topic and returns undefined for missing topics or prob',()=>{expect(professorForLesson('rm-01',list)?.id).toBe('maren');for(const id of ['unknown','empty','prob-test','mixed'])expect(professorForLesson(id,list)).toBeUndefined();expect(professorForSubject(list,'prob')).toBeUndefined();expect(professorById(list,'unknown')).toBeUndefined();});
it('loads only registered professors from learn_professors, without empty assets',async()=>{
 const registry=await loadRegistry(client(professorRowsFixture()));
 expect(registry.map(p=>p.id)).toEqual(['maren']);
 for(const key of ['voice','background','music'])expect(registry[0]).not.toHaveProperty(key);
});
it('rejects overlapping subject assignments',()=>{expect(registrySchema.safeParse([maren,{...maren,id:'other'}]).success).toBe(false);});
it.each(['light','dark','portrait_light','portrait_dark','main'])('validates asset path %s',key=>{const background={light:'/learn/professors/a.webp',dark:'/learn/professors/b.webp',portrait_light:'/learn/professors/c.webp',portrait_dark:'/learn/professors/d.webp'},music={main:'/learn/professors/a.mp3'};const professor={...maren,background,music};expect(registrySchema.safeParse([professor]).success).toBe(true);if(key==='main')music.main='/other/a.mp3';else background[key as keyof typeof background]='/other/a.webp';expect(registrySchema.safeParse([professor]).success).toBe(false);});
it.each(['id','stability','similarity_boost','style','speed'])('requires stamped voice field %s',field=>{
 const voice:Record<string,unknown>={id:'test',stability:.5,similarity_boost:.8,style:0,speed:1};
 expect(registrySchema.safeParse([{...maren,voice}]).success).toBe(true);
 delete voice[field];
 expect(registrySchema.safeParse([{...maren,voice}]).success).toBe(false);
});
