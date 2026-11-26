import {it,expect,vi} from 'vitest';
import registry from '../../../content/professors/professors.json';
import {professorsSchema} from './schema';
import {professorById,professorForSubject,professorForLesson} from './index';
vi.mock('../../../content/curricula/lesson-topics.json',()=>({default:{lessons:{'rm-01':['basic.number'],'prob-test':['prob.first'],'mixed':['prob.first','basic.number'],empty:[],'func-test':['linear'],'frame-test':['basic.func.frame']}}}));
it('finds the subject in the master list, not from the key prefix',()=>{expect(professorForLesson('frame-test')?.id).toBe('maren');expect(professorForLesson('func-test')).toBeUndefined();});
it('loads the single professor without assets',()=>{expect(professorsSchema.parse(registry).professors).toHaveLength(1);expect(professorById('maren')).toMatchObject({name:'마렌 토브',subject_ids:['basic']});for(const key of ['voice','background','music'])expect(professorById('maren')).not.toHaveProperty(key);});
it('rejects overlapping subject assignments',()=>{expect(professorsSchema.safeParse({...registry,professors:[...registry.professors,{...registry.professors[0],id:'other'}]}).success).toBe(false);});
it.each(['light','dark','portrait_light','portrait_dark','main'])('validates asset path %s',key=>{const background={light:'/learn/professors/a.webp',dark:'/learn/professors/b.webp',portrait_light:'/learn/professors/c.webp',portrait_dark:'/learn/professors/d.webp'},music={main:'/learn/professors/a.mp3'};const professor={...registry.professors[0],background,music};expect(professorsSchema.safeParse({...registry,professors:[professor]}).success).toBe(true);if(key==='main')music.main='/other/a.mp3';else background[key as keyof typeof background]='/other/a.webp';expect(professorsSchema.safeParse({...registry,professors:[professor]}).success).toBe(false);});
it('uses the first topic and returns undefined for missing topics or prob',()=>{expect(professorForLesson('rm-01')?.id).toBe('maren');for(const id of ['unknown','empty','prob-test','mixed'])expect(professorForLesson(id)).toBeUndefined();expect(professorForSubject('prob')).toBeUndefined();expect(professorById('unknown')).toBeUndefined();});
it.each(['id','stability','similarity_boost','style','speed'])('requires stamped voice field %s',field=>{
 const voice:Record<string,unknown>={id:'test',stability:.5,similarity_boost:.8,style:0,speed:1};
 const withVoice=()=>({...registry,professors:[{...registry.professors[0],voice}]});
 expect(professorsSchema.safeParse(withVoice()).success).toBe(true);
 delete voice[field];
 expect(professorsSchema.safeParse(withVoice()).success).toBe(false);
});
