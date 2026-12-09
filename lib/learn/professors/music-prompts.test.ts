import {expect,it} from 'vitest';
import {musicPrompt} from './music-prompts';
import {SHIPPED_PROFESSOR_IDS} from './assets';

it('writes one Suno prompt each for the intro screen and the study bgm of every shipped professor',()=>{
 const seen=new Set<string>();
 for(const id of SHIPPED_PROFESSOR_IDS){
  const m=musicPrompt(id);expect(m,id).toBeDefined();
  expect(m!.intro).toMatch(/^Title: "\w+'s Intro"\. Instrumental background music for the intro screen of an online math lecture, /);
  expect(m!.bgm).toMatch(/^Title: "\w+'s Study BGM"\. Instrumental background music to play quietly under a spoken online math lecture, for students studying /);
  for(const text of [m!.intro,m!.bgm]){
   expect(text).toContain('feel of MapleStory game background music');expect(text).toContain('Keep the MapleStory nostalgia and warmth');
   expect(text).toContain('no vocals.');expect(text).not.toMatch(/undefined|\s{2}/);expect(text.length).toBeLessThanOrEqual(1000);
   expect(seen.has(text)).toBe(false);seen.add(text);
  }
  expect(m!.bgm).toContain('no catchy melody, no build-up, no climax');expect(m!.bgm).toContain('no drums');
 }
 expect(musicPrompt('nobody')).toBeUndefined();
});
it('keeps the two Maren prompts exactly as approved',()=>{
 const m=musicPrompt('maren')!;
 expect(m.intro).toBe(`Title: "Maren's Intro". Instrumental background music for the intro screen of an online math lecture, with the nostalgic, heartwarming feel of MapleStory game background music. A grand, uplifting orchestral opening for students making a determined fresh start on the basics. A noble solo cello melody begins warm and low, then swells into a full string orchestra with French horns and soft timpani rolls. Majestic, hopeful, dignified and wise, never rushed, around 72 bpm. A short memorable theme that starts right away, builds to a broad, triumphant peak and resolves on a strong, warm final chord. Keep the MapleStory nostalgia and warmth, but not the cute or playful side. No piano, no music box, no bells, no electronic sounds, no vocals.`);
 expect(m.bgm).toBe(`Title: "Maren's Study BGM". Instrumental background music to play quietly under a spoken online math lecture, for students studying the basics, with the nostalgic, heartwarming feel of MapleStory game background music. Soft sustained low strings with a gentle cello line and distant warm French horn, calm, steady and reassuring, like a patient old teacher sitting beside you. A gentle, flowing pace with a soft steady pulse, around 84 bpm. Sparse and unobtrusive: no catchy melody, no build-up, no climax, the same quiet volume from start to finish, so it never distracts from the voice. Smooth beginning and ending so it can loop. Keep the MapleStory nostalgia and warmth, but not the cute or playful side. No piano, no music box, no bells, no drums, no timpani, no electronic sounds, no vocals.`);
});
