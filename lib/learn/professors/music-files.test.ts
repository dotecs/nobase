import {readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import {professorMusicSchema} from './schema';
import {GUEST_LESSON_MUSIC,PUBLIC_SUBJECT_INTRO_AUDIO} from './subject-intros';

/** 등록부(learn_professors.music)에 넣는 곡 파일. 기록: docs/review/learn-professor-music-v1.sql, learn-professor-music-v2.sql, learn-professor-music-v3.sql */
const IDS=['maren','rio','ordin','serin','isol','teo','nadia','kael'];
const BGM:Record<string,string>={maren:'/learn/professors/maren/bgm-v1.mp3'};
const MUSIC=Object.fromEntries(IDS.map((id)=>[id,{main:`/learn/professors/${id}/intro-v1.mp3`,...(BGM[id]?{bgm:BGM[id]}:{})}]));
it('ships each registered music file as a plain mp3 without tags that name its source or maker',()=>{
 for(const [id,music] of Object.entries(MUSIC)){
  expect(professorMusicSchema.safeParse(music).success,id).toBe(true);
  for(const path of [music.main,...(music.bgm?[music.bgm]:[])]){
  const bytes=readFileSync('public'+path);
  expect(bytes.subarray(0,3).toString('latin1'),id).not.toBe('ID3');
  expect(bytes[0],id).toBe(0xff);
  expect(bytes.length,id).toBeLessThanOrEqual(5*1024*1024);
  const text=bytes.toString('latin1').toLowerCase();
  expect(text.includes('suno'),id).toBe(false);
  }
 }
});
it('lets guests hear the music of the free lessons (rm-01~05, all by maren)',()=>{
 const open=[...PUBLIC_SUBJECT_INTRO_AUDIO,...GUEST_LESSON_MUSIC];
 for(const path of Object.values(MUSIC.maren))expect(open,path).toContain(path);
});
