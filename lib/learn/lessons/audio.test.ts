import { describe,it,expect,vi } from 'vitest';
import { AUDIO_BATCH_LIMIT,audioHash,audioPlan,generateLessonAudio,requestSpeech } from './audio';
import { prototypeLesson } from './prototype-fixture';
const response=()=>Response.json({audio_base64:'SUQz',alignment:{characters:['가','나'],character_start_times_seconds:[0,.2],character_end_times_seconds:[.2,.5]}});
describe('server lesson audio',()=>{
 it('hashes effective script, role directions, voice and model',()=>{const sentence={id:'a',role:'think' as const,text:'$x=-7$'};const hash=audioHash(sentence);expect(audioHash({...sentence,text:'$x=-8$'})).not.toBe(hash);expect(audioHash({...sentence,role:'say'})).not.toBe(hash);expect(audioHash(sentence,'other')).not.toBe(hash);expect(audioHash(sentence,undefined,'other')).not.toBe(hash);});
 it('does not call speech or storage without a key',async()=>{const fetcher=vi.fn(),save=vi.fn();expect((await generateLessonAudio(prototypeLesson(),1,{key:'',existing:[],save,fetcher})).noKey).toBe(true);expect(fetcher).not.toHaveBeenCalled();expect(save).not.toHaveBeenCalled();});
 it('skips unchanged sentences and resumes after partial failures',async()=>{const lesson=prototypeLesson();lesson.scenes=[{...lesson.scenes[0],narration:lesson.scenes[0].narration}];const existing=[{sentence_id:lesson.scenes[0].narration[0].id,text_hash:audioHash(lesson.scenes[0].narration[0])}];const fetcher=vi.fn().mockResolvedValueOnce(new Response('secret',{status:500})).mockResolvedValueOnce(response());const save=vi.fn();const result=await generateLessonAudio(lesson,2,{key:'test-secret',existing,save,fetcher});expect(result).toMatchObject({generated:1,skipped:1,remaining:1});expect(result.failed).toHaveLength(1);expect(JSON.stringify(result)).not.toContain('test-secret');expect(save.mock.calls[0][0].path).toMatch(/^rm-11\/2\/s1-3-.+\.mp3$/);});
 it('caps each sequential run at five sentences to return before the action deadline',async()=>{const lesson=prototypeLesson();lesson.scenes=[{...lesson.scenes[0],narration:Array.from({length:62},(_,i)=>({id:'s'+i,role:'say' as const,text:'안녕하세요'}))}];let active=0,max=0;const fetcher=vi.fn(async()=>{active++;max=Math.max(max,active);await Promise.resolve();active--;return response();});const result=await generateLessonAudio(lesson,1,{key:'test',existing:[],save:async()=>{},fetcher});expect(result.generated).toBe(AUDIO_BATCH_LIMIT);expect(result.remaining).toBe(62-AUDIO_BATCH_LIMIT);expect(max).toBe(1);expect(audioPlan(lesson,[]).batch).toHaveLength(AUDIO_BATCH_LIMIT);});
 it('sends the requested model, voice settings and output format',async()=>{const fetcher=vi.fn<typeof fetch>().mockResolvedValue(response());await requestSpeech('대본','voice','secret',1000,fetcher);expect(fetcher.mock.calls[0][0]).toContain('/with-timestamps?output_format=mp3_44100_128');const options=fetcher.mock.calls[0][1] as RequestInit;expect(JSON.parse(String(options.body))).toMatchObject({model_id:'eleven_v4',voice_settings:{stability:.5,similarity_boost:.8,style:0,use_speaker_boost:true}});});
 it('aborts a stalled speech request',async()=>{const fetcher=vi.fn<typeof fetch>((...args)=>new Promise<Response>((_resolve,reject)=>args[1]?.signal?.addEventListener('abort',()=>reject(new Error('aborted')))));await expect(requestSpeech('대본','voice','secret',5,fetcher)).rejects.toThrow('aborted');});
});

// Values calculated with the original audio.ts before the professor change.
import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {lessonVoice,LESSON_VOICE} from './audio';
import type {Lesson} from './schema';
import legacyHashes from './legacy-audio-hashes.json';
const stampedVoice={id:'test-professor',stability:.5,similarity_boost:.8,style:0,speed:1};
it('preserves the original fixed hash with no voice column or null',()=>{vi.stubEnv('ELEVENLABS_VOICE_ID','');try{for(const row of [{},{voice:null}])expect(audioHash({id:'fixed',role:'say',text:'안녕하세요'},lessonVoice(row))).toBe('6e9fed642760c593ceaed0f433fd18c911ad6d3ce6f4d52bc13ed7b8f06bb43e');}finally{vi.unstubAllEnvs();}});
it('preserves every hash across all 31 existing lessons (616 sentences)',()=>{vi.stubEnv('ELEVENLABS_VOICE_ID','');try{const files=readdirSync('content/lessons').filter(f=>f.endsWith('.json')).sort();expect(files).toHaveLength(31);const hashes=files.flatMap(f=>(JSON.parse(readFileSync('content/lessons/'+f,'utf8')) as Lesson).scenes.flatMap(s=>s.narration.map(n=>audioHash(n,lessonVoice({})))));expect(hashes).toHaveLength(616);expect(createHash('sha256').update(JSON.stringify(hashes)).digest('hex')).toBe('36e44ade4694e68e2d9105a6d226ff4102fff943f57bfde1ad08b0f198a45bec');}finally{vi.unstubAllEnvs();}});
it('falls back to the environment and prioritizes a stamped voice',()=>{vi.stubEnv('ELEVENLABS_VOICE_ID','test-env');try{expect(lessonVoice({})).toBe('test-env');expect(lessonVoice({voice:null})).toBe('test-env');expect(lessonVoice({voice:stampedVoice})).toEqual(stampedVoice);vi.stubEnv('ELEVENLABS_VOICE_ID','');expect(lessonVoice({})).toBe(LESSON_VOICE);}finally{vi.unstubAllEnvs();}});
it.each(['id','stability','similarity_boost','style','speed'] as const)('hashes stamped voice field %s',key=>{const sentence={id:'s',role:'say' as const,text:'안녕하세요'},hash=audioHash(sentence,stampedVoice);expect(audioHash(sentence,{...stampedVoice,[key]:key==='id'?'other':.7})).not.toBe(hash);expect(audioHash(sentence,stampedVoice.id)).not.toBe(hash);});
it('uses one stamped voice and all settings for every sentence in a version',async()=>{const lesson=prototypeLesson();lesson.scenes=[lesson.scenes[0]];const fetcher=vi.fn<typeof fetch>().mockImplementation(async()=>response()),save=vi.fn();const result=await generateLessonAudio(lesson,4,{key:'test',voice:lessonVoice({voice:stampedVoice}),existing:[],save,fetcher});expect(result.generated).toBe(lesson.scenes[0].narration.length);for(const [url,options] of fetcher.mock.calls){expect(url).toContain('/test-professor/');expect(JSON.parse(String(options?.body)).voice_settings).toEqual({stability:.5,similarity_boost:.8,style:0,speed:1,use_speaker_boost:true});}expect(save.mock.calls.map(([row])=>row.text_hash)).toEqual(lesson.scenes[0].narration.map(s=>audioHash(s,stampedVoice)));});

it.each(Object.entries(legacyHashes.lessons))('preserves each pre-change sentence hash in %s', (file, expected) => {
 vi.stubEnv('ELEVENLABS_VOICE_ID','');
 try {
  const lesson=JSON.parse(readFileSync('content/lessons/'+file,'utf8')) as Lesson;
  for(const row of [{},{voice:null}]) {
   expect(lesson.scenes.flatMap(scene=>scene.narration.map(sentence=>({id:sentence.id,hash:audioHash(sentence,lessonVoice(row))})))).toEqual(expected);
  }
 } finally {vi.unstubAllEnvs();}
});
it('ignores JSONB key ordering but keeps all stamped settings',()=>{
 const sentence={id:'s',role:'say' as const,text:'안녕하세요'};
 const reordered={speed:stampedVoice.speed,style:stampedVoice.style,similarity_boost:stampedVoice.similarity_boost,stability:stampedVoice.stability,id:stampedVoice.id};
 expect(audioHash(sentence,reordered)).toBe(audioHash(sentence,stampedVoice));
});
it('keeps a stamped version stable when the environment voice changes',()=>{
 try {
  vi.stubEnv('ELEVENLABS_VOICE_ID','old-test-voice');
  const lesson=prototypeLesson(),sentence=lesson.scenes[0].narration[0];
  const stamped=audioHash(sentence,lessonVoice({voice:stampedVoice})),legacy=audioHash(sentence,lessonVoice({}));
  vi.stubEnv('ELEVENLABS_VOICE_ID','new-test-voice');
  expect(audioHash(sentence,lessonVoice({voice:stampedVoice}))).toBe(stamped);
  expect(audioHash(sentence,lessonVoice({}))).not.toBe(legacy);
 } finally {vi.unstubAllEnvs();}
});
it('keeps the exact legacy request settings without adding speed',async()=>{
 const fetcher=vi.fn<typeof fetch>().mockResolvedValue(response());
 await requestSpeech('대본','legacy-test','test-key',1000,fetcher);
 expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body)).voice_settings).toEqual({stability:.5,similarity_boost:.8,style:0,use_speaker_boost:true});
});
