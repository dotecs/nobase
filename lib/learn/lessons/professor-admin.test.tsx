import {afterEach, beforeEach, expect, it, vi} from 'vitest';
import {prototypeLesson} from './prototype-fixture';
import {audioHash, lessonVoice} from './audio';
const mocks=vi.hoisted(()=>({db:vi.fn(),generate:vi.fn()}));
vi.mock('@/lib/learn/runtime',()=>({requireCoach:vi.fn(),runtimeError:()=> 'unexpected error'}));
vi.mock('@/lib/learn/lessons/data',()=>({lessonDb:mocks.db}));
vi.mock('@/lib/learn/lessons/audio',async importOriginal=>({...await importOriginal<typeof import('./audio')>(),generateLessonAudio:mocks.generate}));
vi.mock('next/cache',()=>({revalidatePath:vi.fn()}));
import LessonsPage from '@/app/(admin)/admin/learn/lessons/page';
import {generateAudio} from '@/app/(admin)/admin/learn/lessons/actions';

const stamped={id:'version-voice',stability:.2,similarity_boost:.6,style:.3,speed:1.1};
beforeEach(()=>{vi.clearAllMocks();vi.stubEnv('ELEVENLABS_VOICE_ID','legacy-test');vi.stubEnv('ELEVENLABS_API_KEY','fake-unit-test-key');});
afterEach(()=>vi.unstubAllEnvs());

function setup(stamp:{voice?:typeof stamped|null}) {
 const body=prototypeLesson(),row={id:body.id,version:2,title:body.title,status:'draft',kind:body.kind,body,...stamp};
 const audio=body.scenes.flatMap(scene=>scene.narration.map(sentence=>({lesson_id:row.id,lesson_version:2,sentence_id:sentence.id,text_hash:audioHash(sentence,lessonVoice(row)),alignment:{test:true}})));
 const selections:{table:string;columns:string}[]=[];
 mocks.db.mockReturnValue({from:(table:string)=>{
  let single=false;
  const result=()=>({data:table==='learn_lessons'?(single?row:[row]):audio,error:null});
  const query={select:(columns:string)=>{selections.push({table,columns});return query;},eq:()=>query,order:()=>query,range:()=>query,single:()=>{single=true;return query;},then:(resolve:(value:unknown)=>void)=>Promise.resolve(result()).then(resolve)};
  return query;
 }});
 return {row,audio,selections};
}

it.each([{}, {voice:null}, {voice:stamped}])('admin counts unchanged audio for legacy and stamped rows %j',async stamp=>{
 const {audio,selections}=setup(stamp);
 const element=await LessonsPage();
 expect(element.props.rows).toEqual([expect.objectContaining({total:audio.length,generated:audio.length,missing:0,characters:0})]);
 expect(selections.filter(s=>s.table==='learn_lessons')).toEqual([{table:'learn_lessons',columns:'*'}]);
});

it.each([{}, {voice:null}, {voice:stamped}])('admin generation passes the lesson version voice %j',async stamp=>{
 const {row,selections}=setup(stamp);
 const result={generated:0,skipped:1,remaining:0,failed:[]};mocks.generate.mockResolvedValue(result);
 expect(await generateAudio(row.id,2)).toEqual({result});
 expect(mocks.generate).toHaveBeenCalledWith(row.body,2,expect.objectContaining({voice:lessonVoice(row)}));
 expect(selections.filter(s=>s.table==='learn_lessons')).toEqual([{table:'learn_lessons',columns:'*'}]);
});
