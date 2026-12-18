'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {StudioIntro,introMeta} from './StudioIntro';
import {StudioSoundtrack} from './sound/StudioSoundtrack';
import {useStudioSound,useStudioVoice} from './sound/useStudioSound';
import {MemoConceptContext} from './chalk/MemoContext';
import {routeNext,type LessonRoute} from '@/lib/learn/lessons/route';
import {professorCaptionTint} from '@/lib/learn/professors/assets';
import {INTRO_SECONDS,type LessonHost} from '@/lib/learn/professors/host';
import {usePortrait} from './StageLayout';
import {PortraitSurface} from './PortraitSurface';
import {useLessonCompletion} from './useLessonCompletion';
import {ReferenceChip} from './ReferenceChip';
import {LessonTopBar} from './LessonTopBar';
import type {StudyMap} from '@/lib/learn/lessons/study-map';
import {CourseSidebar} from './CourseSidebar';
import {nextLessonAction,type CurriculumView} from '@/lib/learn/lessons/curriculum';
import {lessonClock,sceneNeedsContinue,sceneTitle} from '@/lib/learn/lessons/lesson-clock';
import type {Alignment} from '@/lib/learn/lessons/alignment';
import type {Lesson} from '@/lib/learn/lessons/schema';
import type {ConceptNode,ConceptEdge,LessonEvent} from '@/lib/learn/lessons/types';
import type {ConceptLoader} from '@/components/learn/lesson/ConceptDialog';
import {ConceptDialog} from '@/components/learn/lesson/ConceptDialog';
import {StudioVideoDialog} from './StudioVideoDialog';
import {ConceptTrace} from '@/components/learn/lesson/ConceptTrace';
import {exploredState} from '@/lib/learn/lessons/stage-controls';
import {ChalkSurface} from './ChalkSurface';
import {StudioFrame} from './StudioFrame';
import StudioShell from './StudioShell';
import type {ProfessorBackground} from '@/lib/learn/professors/schema';
import StudioPlayer from './StudioPlayer';
import {LessonNavigation} from './LessonNavigation';
import {LessonContents} from './LessonContents';
import {StudioComplete} from './StudioComplete';
import {useLessonNavigation} from './useLessonNavigation';
import {useLessonEvents} from './useLessonEvents';
import {StudioStage} from './stages/StudioStage';
import {EMPTY_QUIZ,quizCanContinue,type QuizState} from '@/lib/learn/lessons/quiz';
import {StageControls} from './stages/StageControls';
import {TraceDrawer} from './TraceDrawer';
const EMPTY_AUDIO:Record<string,string>={},EMPTY_DURATIONS:Record<string,number|null>={},EMPTY_GRAPH={nodes:[] as ConceptNode[],edges:[] as ConceptEdge[]};
export type StudioViewerProps={initialTheme?:'dark'|'light';saveTheme?:(theme:'dark'|'light')=>Promise<unknown>;autoplayFirst?:boolean;admin?:boolean;referenceLessonId?:string;course?:CurriculumView;alignments?:Record<string,Alignment|null>;frame?:boolean;chrome?:boolean;lesson:Lesson;graph?:typeof EMPTY_GRAPH;audio?:Record<string,string>;durations?:Record<string,number|null>;record?:(events:LessonEvent[])=>Promise<{error?:string}>;loadConcept?:ConceptLoader;recordDuration?:(id:string,ms:number)=>Promise<unknown>;refreshAudio?:()=>Promise<Record<string,string>>;startPractice?:()=>Promise<{id?:string;error?:string;empty_reason?:string|null}>;/** 무료 시청자에게 '연습 문제로' 대신 보여 줄 상담 버튼 */cta?:{label:string;href:string};/** 비로그인 시청자 — 다음 강의는 카카오 로그인 후 */guest?:boolean;/** 같은 강의의 원본 동영상(embed URL) */video?:{title:string;src:string;open?:boolean};/** 강의를 맡은 교수의 스튜디오 배경 */background?:ProfessorBackground;/** 강의를 맡은 교수(도입 화면·머리글·왼쪽 패널·배경음악). 없으면 교수 칸 없이 그린다 */host?:LessonHost;/** 이 학습자에게 지금 필요한 강의(왼쪽 패널·끝 화면·이어 듣기) *//** 맨 위 바의 수강 지도 */studyMap?:StudyMap;route?:LessonRoute;/** 진단 전 수강생에게 진단 안내를 보여 준다 */diagnosticHint?:boolean};

export function StudioViewer(props:StudioViewerProps){return <LessonViewer key={props.lesson.id} {...props}/>;}

function LessonViewer({studyMap,lesson,course,alignments,graph=EMPTY_GRAPH,audio=EMPTY_AUDIO,durations=EMPTY_DURATIONS,record,loadConcept,recordDuration,startPractice,refreshAudio,frame=false,chrome=true,admin=false,referenceLessonId=lesson.id,autoplayFirst=false,initialTheme,saveTheme,cta,guest=false,video,background,host,route,diagnosticHint=false}:StudioViewerProps){
  const [videoOpen,setVideoOpen]=useState(Boolean(video?.open));
  /* 전체 화면(집중 모드)은 재생 도구의 버튼으로 여닫는다. */
  const toggleFullscreen=()=>{if(focused){setFocused(false);if(document.fullscreenElement)void document.exitFullscreen().catch(()=>{});}else{setFocused(true);void document.documentElement.requestFullscreen?.().catch(()=>{});}};
  /* 강의 중 배경음악: 강의용 곡이 있으면 그것을, 없으면 도입 곡을 쓴다. */
  const lessonMusic=host?.bgm??host?.music;
  const sound=useStudioSound(),voice=useStudioVoice(),[lessonPlaying,setLessonPlaying]=useState(false),[finale,setFinale]=useState(false);
  // 도입 화면: 처음부터 볼 때만(이어 보기·장면 지정·이어 듣기로 넘어온 강은 생략). 교수가 없는 강의는 띄우지 않는다.
  const [intro,setIntro]=useState<'pending'|'open'|'done'>('pending'),startLesson=useRef<()=>void>(()=>{});
  const [measured,setMeasured]=useState<Record<string,number>>({});
  const known=useMemo(()=>({...durations,...measured}),[durations,measured]);
  const clock=useMemo(()=>lessonClock(lesson,known),[lesson,known]);
  const nav=useLessonNavigation(lesson,clock,autoplayFirst),index=nav.cursor.index,scene=lesson.scenes[index],events=useLessonEvents(record);
  const [theme,setThemeState]=useState<'dark'|'light'>(initialTheme??'light'),[focused,setFocused]=useState(false),[captions,setCaptions]=useState(true),[manual,setManual]=useState<number|null>(null),[concept,setConcept]=useState<string|null>(null),[trace,setTrace]=useState<string|null>(null),[gaps,setGaps]=useState<string[]>([]),[notice,setNotice]=useState('');
  useEffect(()=>{if(nav.ready&&intro==='pending')setIntro(host&&chrome&&!frame&&!autoplayFirst&&nav.time===0?'open':'done');},[nav.ready,nav.time,intro,host,chrome,frame,autoplayFirst]);
  useEffect(()=>{try{if(localStorage.getItem('studio.captions')==='off')setCaptions(false);}catch{}},[]);
  const toggleCaptions=()=>setCaptions(value=>{const next=!value;try{localStorage.setItem('studio.captions',next?'on':'off');}catch{}return next;});
  const changeTheme=(next:'dark'|'light')=>{setThemeState(next);void saveTheme?.(next);};
  const [waiting,setWaiting]=useState(false),[quiz,setQuiz]=useState<QuizState>(EMPTY_QUIZ),[sceneBar,setSceneBar]=useState(false);
  useEffect(()=>{setTrace(null);setConcept(null);setManual(null);setWaiting(false);setQuiz(EMPTY_QUIZ);},[scene.id]);
  const names=useMemo(()=>Object.fromEntries(graph.nodes.map(n=>[n.id,n.name])),[graph]);
  const emit=(event:LessonEvent)=>{events.emit(event);if(event.type==='gap'&&typeof event.payload.concept_id==='string'){const id=event.payload.concept_id;setGaps(old=>old.includes(id)?old:[...old,id]);}};
  const [autoAdvance,setAutoAdvance]=useState(false);
  useEffect(()=>{try{setAutoAdvance(localStorage.getItem('studio.autoNextLesson')==='on');}catch{}},[]);
  const toggleAutoAdvance=()=>{const enabled=!autoAdvance;setAutoAdvance(enabled);try{localStorage.setItem('studio.autoNextLesson',enabled?'on':'off');}catch{}};
  const completion=useLessonCompletion(()=>{nav.markComplete();emit({type:'complete',payload:{scene_id:scene.id}});void events.flush();});
  const sequenceNext=nextLessonAction(course,lesson.id),recommended=guest?undefined:routeNext(route,course?.query),nextAction=recommended??sequenceNext,next=guest&&nextAction.lessonId?{...nextAction,label:'카카오 로그인하고 다음 강의'}:nextAction;
  const shownCourse=course&&completion.completed?{...course,completed:[...new Set([...(course.completed??[]),lesson.id])]}:course;
  const [adminMode,setAdminMode]=useState(true);
  useEffect(()=>{try{if(localStorage.getItem('studio.adminMode')==='off')setAdminMode(false);}catch{}},[]);
  const toggleAdminMode=()=>setAdminMode(value=>{const next=!value;try{localStorage.setItem('studio.adminMode',next?'on':'off');}catch{}return next;});
  const adminOn=admin&&adminMode;
  const move=(target:number)=>{if(target<0||target>=lesson.scenes.length)return;setWaiting(false);setManual(null);nav.navigate(clock.sceneStarts[target],true);};
  const continueLesson=()=>{setWaiting(false);if(index===lesson.scenes.length-1)completion.onEnded();else move(index+1);};
  const isQuiz=scene.stage.type==='quiz',lastScene=index===lesson.scenes.length-1;
  /* 확인 문제는 맞힌 뒤에도 해설을 읽도록 멈춰 있고, "계속"을 눌러야 넘어간다. 마지막 장면을 맞혔으면 완강은 이때 바로 기록한다. */
  /* 마지막 장면의 설명이 끝나면 배경음악을 맺는다. 다시 재생하거나 장면을 옮기면 되돌린다. */
  useEffect(()=>{if(lessonPlaying)setFinale(false);},[lessonPlaying]);
  useEffect(()=>{setFinale(false);},[scene.id]);
  const sceneEnded=()=>{if(lastScene)setFinale(true);nav.markScene();if(sceneNeedsContinue(scene)){setWaiting(true);if(quiz.result==='correct'&&lastScene)completion.record();}else continueLesson();};
  const leaveQuiz=()=>{nav.markScene();setWaiting(false);if(lastScene)completion.show();else move(index+1);};
  const seekLesson=(time:number,playing:boolean)=>{setWaiting(false);setManual(null);nav.navigate(time,playing);};
  const proceed=async()=>{nav.save();await events.flush();window.location.assign(next.href);};
  const practice=async()=>{if(!startPractice)return;setNotice('학습을 준비하고 있어요.');try{await events.flush();const result=await startPractice();if(result.id)window.location.assign('/learn/session/'+encodeURIComponent(result.id));else setNotice(result.error??'학습 홈에서 다음 학습을 확인해 주세요.');}catch{setNotice('학습을 시작하지 못했습니다. 다시 시도해 주세요.');}};
  /* 배경음악은 장면 플레이어(장면마다 새로 만들어진다) 밖에 둔다. 안에 두면 장면이 바뀔 때마다 곡이 처음부터 다시 나온다. */
  return <><StudioFrame enabled={frame}><StudioPlayer key={scene.id+':'+nav.ready} scene={scene} initialTime={nav.cursor.local} seekRequest={nav.cursor} autoplay={nav.ready&&nav.cursor.autoplay} autoplayDelay={nav.phase==='in'?120:0}
    onSceneEnd={sceneEnded} onProgress={(local,playing)=>{setLessonPlaying(playing);if(nav.ready)nav.progress(index,local);}} onKnownDuration={(id,ms)=>setMeasured(old=>({...old,[id]:ms}))}
    transport={adminOn&&sceneBar?undefined:{time:nav.time,total:clock.total,chapters:lesson.scenes.map((s,i)=>({title:sceneTitle(s),time:clock.sceneStarts[i]})),onSeek:seekLesson}}
    referenceLessonId={adminOn&&chrome?referenceLessonId:undefined} showCaptions={captions} onToggleCaptions={toggleCaptions} music={lessonMusic?{on:sound.on,volume:sound.volume,onToggle:sound.toggle,onVolume:sound.setVolume}:undefined} voice={{muted:voice.muted,level:voice.level,onToggle:voice.toggle,onVolume:voice.setVolume}} fullscreen={chrome&&!frame?{on:focused,onToggle:toggleFullscreen}:undefined} audioUrls={audio} alignments={alignments} durations={known} worked={lesson.kind==='worked'} onEvent={nav.ready?emit:undefined} onDuration={recordDuration} refreshAudio={refreshAudio}
    onPrevious={()=>adminOn?move(index-1):seekLesson(nav.time-5000,true)} onNext={()=>adminOn?(index===lesson.scenes.length-1?completion.show():move(index+1)):seekLesson(nav.time+5000,true)} onResume={()=>{setManual(null);if(nav.time>=clock.total)seekLesson(0,true);}} onSeek={()=>setManual(null)}>
    {({state,sentenceStart,bar,caption,pause,play,seek,ended,playing,voiceNotice})=>{
      startLesson.current=play;
      const explored=exploredState(scene,state,manual),display=nav.phase?{...explored,suppressMoves:true,chalk:[],callouts:[],regions:[],tints:{},tintOpacity:{},highlight:null,highlightOpacity:0,dimOthers:false,pulses:{}}:explored;
      const value=scene.stage.type==='slider'?display.params[scene.stage.param.name]:0;
      const explore=(value:number)=>{pause();seek(sentenceStart);setManual(value);};
      const player=<>{bar}{events.notice&&<p role="status">{events.notice}</p>}</>;
      /* 답이나 '계속'을 기다리는 장면에서는 무대를 눌러도 처음부터 다시 틀지 않는다. */
      const stageToggle=()=>{if(waiting||(ended&&sceneNeedsContinue(scene)))return;if(playing)pause();else play();};
      return <StudioShell onStageToggle={stageToggle} onOpenVideo={video?()=>{pause();setVideoOpen(true);}:undefined} lessonTitle={lesson.title} topNav={<LessonTopBar course={shownCourse} lessonId={lesson.id} map={studyMap}/>} avatar={host?.portrait?.src} captionsOn={captions} eyebrow={host?[host.subject,host.name].filter(Boolean).join(' · '):undefined} contents={<LessonContents scenes={lesson.scenes} index={index} completed={nav.completed} onSelect={target=>{pause();move(target);}}/>} transition={nav.phase}
        adminMode={adminMode} onAdminModeChange={admin&&chrome?toggleAdminMode:undefined} frame={frame} chrome={chrome} focusMode={focused} onFocusChange={setFocused} theme={theme} onThemeChange={changeTheme} scene={scene} background={background} captionTint={background&&host?professorCaptionTint(host.id):undefined}
        reference={<>{voiceNotice}{adminOn&&chrome&&<ReferenceChip key={referenceLessonId+'#'+scene.id} lessonId={referenceLessonId} id={scene.id}/>}</>}
        sidebar={<CourseSidebar lesson={lesson} course={shownCourse} time={nav.time} total={clock.total} host={host} route={route} diagnosticHint={diagnosticHint}/>}
        controls={['graph','slider'].includes(scene.stage.type)?<StageControls scene={scene} value={value} onGrab={()=>explore(value)} onExplore={explore}/>:undefined}
        stage={<MemoConceptContext.Provider value={loadConcept?id=>{pause();setConcept(id);}:undefined}><ChalkStage scene={scene} state={display}><StudioStage scene={scene} state={display}
          onTrace={id=>{pause();setTrace(id);emit({type:'dontknow',payload:{scene_id:scene.id,concept_id:id}});}}
          quiz={{state:quiz,onChange:setQuiz,onContinue:()=>{pause();leaveQuiz();}}}
          onQuiz={(option_id,correct)=>{emit({type:'quiz',payload:{scene_id:scene.id,option_id,correct}});if(correct&&lastScene&&(waiting||ended))completion.record();}}/></ChalkStage></MemoConceptContext.Provider>}
        /* 문제를 읽어 주는 말이 끝났거나 채점했으면 자막을 거둔다. 그 자리는 해설이 쓴다. */
        caption={isQuiz&&(ended||quiz.result)?null:caption} player={player}
        navigation={<LessonNavigation admin={adminOn} sceneBar={sceneBar} onScope={()=>setSceneBar(value=>!value)} autoAdvance={autoAdvance} onToggleAutoAdvance={toggleAutoAdvance} autoLabel={recommended?'추천 강의 이어 듣기':undefined} completionLabel={next.label} player={player} scenes={lesson.scenes} index={index} ended={ended} waiting={!isQuiz&&(waiting||(ended&&sceneNeedsContinue(scene)))} waitingHint={scene.stage.type==='slider'?'직접 움직여 본 뒤 계속을 누르세요':undefined} onContinue={continueLesson} onMove={target=>{pause();move(target);}} onComplete={()=>{pause();completion.show();}}/>}
        overlay={<>{intro==='open'&&host&&<StudioIntro host={host} title={lesson.title} goal={lesson.goal??lesson.intro} meta={introMeta(clock.total)} seconds={INTRO_SECONDS} music={sound.on} onDone={()=>{setIntro('done');startLesson.current();}}/>}<StudioComplete recommend={recommended?{title:recommended.title,reason:recommended.reason}:undefined} lessonProgress={adminOn?undefined:isQuiz&&lastScene&&quizCanContinue(quiz)?1:nav.time/clock.total} autoNext={autoAdvance} open={completion.open} seen={nav.completed.length} total={lesson.scenes.length} elapsed={nav.elapsed} gaps={gaps.map(id=>({id,name:names[id]??id}))} next={next} onClose={completion.close} onProceed={proceed} onPractice={startPractice?()=>void practice():undefined} cta={cta} notice={notice||events.notice}/>{concept&&loadConcept&&<ConceptDialog key={concept} id={concept} load={loadConcept} onClose={()=>setConcept(null)}/>}{videoOpen&&video&&<StudioVideoDialog title={video.title} src={video.src} onClose={()=>setVideoOpen(false)}/>}{trace&&<TraceDrawer onClose={()=>setTrace(null)}><ConceptTrace key={trace} start={trace} nodes={graph.nodes} edges={graph.edges} onEvent={emit} onClose={()=>setTrace(null)}/></TraceDrawer>}</>}/>;
    }}
  </StudioPlayer></StudioFrame>{lessonMusic&&sound.on&&intro==='done'&&<StudioSoundtrack src={lessonMusic} playing={lessonPlaying} volume={sound.volume} ending={finale}/>}</>;
}

function ChalkStage({scene,state,children}:{scene:import('@/lib/learn/lessons/schema').Scene;state:import('@/lib/learn/lessons/stage-state').StageState;children:React.ReactNode}){const portrait=usePortrait();if(portrait&&!['figure','quiz'].includes(scene.stage.type))return <PortraitSurface scene={scene} state={state}>{children}</PortraitSurface>;return ['graph','slider'].includes(scene.stage.type)?children:<ChalkSurface scene={scene} state={state} marks={state.chalk??[]} revision={scene.id+JSON.stringify(state.revealed)}>{children}</ChalkSurface>;}
