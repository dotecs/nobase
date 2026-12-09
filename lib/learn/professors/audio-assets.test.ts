import {readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import {INTRO_VOICE_IDS,professorIntroVoice} from './audio-assets';

it('ships each lecture intro voice as a small mp3 without tags that name its source',()=>{
 expect(INTRO_VOICE_IDS).toContain('maren');
 for(const id of INTRO_VOICE_IDS){
  const voice=professorIntroVoice(id)!;
  expect(voice.src).toBe(`/learn/professors/${id}/intro-voice-v1.mp3`);
  const bytes=readFileSync('public'+voice.src);
  expect(bytes.subarray(0,3).toString('latin1'),id).not.toBe('ID3');expect(bytes[0],id).toBe(0xff);
  expect(bytes.length,id).toBeLessThanOrEqual(2*1024*1024);
  expect(bytes.toString('latin1').toLowerCase().includes('elevenlabs'),id).toBe(false);
 }
 expect(professorIntroVoice('nobody')).toBeUndefined();
});
