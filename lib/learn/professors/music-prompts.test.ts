import {expect,it} from 'vitest';
import {musicPrompt,MUSIC_STYLE_MAX} from './music-prompts';
import {SHIPPED_PROFESSOR_IDS} from './assets';

it('has an intro and a lesson bgm style for every shipped professor, within the Suno limit',()=>{
 const seen=new Set<string>();
 for(const id of SHIPPED_PROFESSOR_IDS){
  const m=musicPrompt(id);expect(m,id).toBeDefined();
  for(const text of [m!.intro,m!.bgm]){
   expect(text.startsWith('MapleStory game BGM feel, nostalgic cozy MMORPG ')).toBe(true);
   expect(text).toContain('instrumental');expect(text.length).toBeLessThanOrEqual(MUSIC_STYLE_MAX);
   expect(seen.has(text)).toBe(false);seen.add(text);
  }
  expect(m!.intro).toContain('town theme');expect(m!.bgm).toContain('field theme');expect(m!.bgm).toContain('no drums');
 }
 expect(musicPrompt('nobody')).toBeUndefined();
});
