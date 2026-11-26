import {it,expect,vi,afterEach} from 'vitest';
import {prototypeLesson} from './prototype-fixture';
import {audioHash,lessonVoice} from './audio';
const mocks=vi.hoisted(()=>({client:vi.fn()}));
vi.mock('@/lib/supabase-admin',()=>({createAdminSupabaseClient:mocks.client}));
import {audioPlayback} from './data';
afterEach(()=>vi.unstubAllEnvs());
it.each([{}, {voice:null}, {voice:{id:'stamped',stability:.4,similarity_boost:.7,style:.1,speed:1.1}}])('plays matching audio with old or stamped DB row %j',async stamp=>{
 vi.stubEnv('ELEVENLABS_VOICE_ID','test-env');
 const body=prototypeLesson(),sentence=body.scenes[0].narration[0],row={id:body.id,version:1,body,...stamp};
 const audio={sentence_id:sentence.id,text_hash:audioHash(sentence,lessonVoice(row)),path:body.id+'/1/s.mp3',duration_ms:1000};
 const signed=vi.fn().mockResolvedValue({data:[{signedUrl:'test-signed'}],error:null}),select=vi.fn();
 mocks.client.mockReturnValue({from:(table:string)=>{const result={data:table==='learn_lessons'?row:[audio],error:null};const query={then:(resolve:(value:unknown)=>void)=>Promise.resolve(result).then(resolve),eq:()=>query,in:()=>query,order:()=>query,limit:()=>query,maybeSingle:()=>query,select:(columns:string)=>{select(columns);return query;}};return query;},storage:{from:()=>({createSignedUrls:signed})}});
 expect((await audioPlayback(body.id,1)).urls).toEqual({[sentence.id]:'test-signed'});expect(select.mock.calls.every(([columns])=>columns==='*')).toBe(true);expect(signed).toHaveBeenCalledOnce();
});
