import {buildStudyMap} from './study-map';
import {StudyMapMenu} from '@/components/studio/LessonTopBar';
import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {SHIPPED_PROFESSOR_IDS,professorCaptionTint} from '@/lib/learn/professors/assets';
import {renderToStaticMarkup} from 'react-dom/server';
import {Transport} from '@/components/studio/Transport';
import {LessonNavigation} from '@/components/studio/LessonNavigation';
import {parseVoice,voiceLevel} from '@/components/studio/sound/useStudioSound';
import {shouldAutoHideTransport} from '@/components/studio/StudioShell';
import {LessonTopBar,topBarLessons,searchLessons} from '@/components/studio/LessonTopBar';

const noop=()=>{};
const chapters=[{time:0,title:'첫 장면'},{time:20000,title:'둘째 장면'},{time:40000,title:'셋째 장면'}];
const bar=(extra:object={})=><Transport time={25000} total={60000} playing rate={1} captions onPlay={noop} onPause={noop} onSeek={noop} onRate={noop} onCaptions={noop} audio chapters={chapters} {...extra}/>;
const css=(file:string)=>readFileSync('components/studio/'+file,'utf8');

describe('재생 바 배치(영상 플레이어의 익숙한 배치)',()=>{
 it('진행 막대가 맨 위에 오고, 그 아래 왼쪽에 재생·시간·장면, 오른쪽에 속도·자막이 온다',()=>{
  const html=renderToStaticMarkup(bar());
  const order=['재생 위치','일시정지','00:25 / 01:00','02 / 03','<span>둘째 장면</span>','재생 속도','자막 켜기/끄기'].map(text=>html.indexOf(text));
  expect(order.every(at=>at>=0)).toBe(true);expect([...order].sort((a,b)=>a-b)).toEqual(order);
  expect(html).toMatch(/--progress:41\.6/);
 });
 it('배경음악 버튼은 재생 버튼 바로 옆이다',()=>{
  const html=renderToStaticMarkup(bar({music:{on:true,volume:.12,onToggle:noop,onVolume:noop}}));
  expect(html.indexOf('일시정지')).toBeLessThan(html.indexOf('배경음악 켜기/끄기'));expect(html.indexOf('배경음악 켜기/끄기')).toBeLessThan(html.indexOf('00:25 / 01:00'));
 });
 it('설명 음성 버튼은 재생과 배경음악 사이에 있고, 크기에 따라 음소거 상태를 알린다',()=>{
  const voice=(level:number)=>({muted:level===0,level,onToggle:noop,onVolume:noop});
  const html=renderToStaticMarkup(bar({voice:voice(.8),music:{on:true,volume:.12,onToggle:noop,onVolume:noop}}));
  const order=['일시정지','설명 음성 켜기/끄기','배경음악 켜기/끄기','00:25 / 01:00'].map(text=>html.indexOf(text));
  expect(order.every(at=>at>=0)).toBe(true);expect([...order].sort((a,b)=>a-b)).toEqual(order);
  expect(html).toContain('aria-label="설명 음성 켜기/끄기" aria-pressed="true"');
  expect(renderToStaticMarkup(bar({voice:voice(0)}))).toContain('aria-label="설명 음성 켜기/끄기" aria-pressed="false"');
  expect(renderToStaticMarkup(bar())).not.toContain('설명 음성');
 });
 it('음량 막대는 버튼 위에 세로로 떠서 옆 요소를 밀지 않는다',()=>{
  const css=readFileSync('components/studio/player.module.css','utf8');
  expect(css).toMatch(/\.volume \{ position:absolute;[^}]*bottom:100%;/);expect(css).toMatch(/\.volume input \{[^}]*rotate\(-90deg\)/);
 });
 it('설명 음성 설정: 기본 100%, 음소거해도 음량을 기억하고, 깨진 값은 기본값',()=>{
  expect(parseVoice(null)).toEqual({muted:false,volume:1});expect(parseVoice('{"muted":true,"volume":0.4}')).toEqual({muted:true,volume:.4});
  expect(parseVoice('{"volume":7}')).toEqual({muted:false,volume:1});expect(parseVoice('{"volume":0}')).toEqual({muted:false,volume:1});expect(parseVoice('x')).toEqual({muted:false,volume:1});
  expect(voiceLevel({muted:true,volume:.4})).toBe(0);expect(voiceLevel({muted:false,volume:.4})).toBe(.4);
 });
 it('전체 화면 버튼은 재생 도구의 맨 오른쪽에 있다(제목 줄에는 없다)',()=>{
  const html=renderToStaticMarkup(bar({fullscreen:{on:false,onToggle:noop}}));
  expect(html.indexOf('자막 켜기/끄기')).toBeLessThan(html.indexOf('aria-label="전체 화면"'));expect(html).toContain('aria-label="전체 화면" aria-pressed="false"');
  expect(renderToStaticMarkup(bar({fullscreen:{on:true,onToggle:noop}}))).toContain('title="전체 화면 끝내기"');
  for(const label of ['aria-label="집중 모드"','집중 모드 종료'])expect(readFileSync('components/studio/StudioShell.tsx','utf8')).not.toContain(label);
 });
 it('배속은 0.8배부터 2배까지 고른다',()=>{
  const html=renderToStaticMarkup(bar());
  expect([...html.matchAll(/<option value="([\d.]+)"/g)].map(m=>Number(m[1]))).toEqual([.8,1,1.25,1.5,1.75,2]);
 });
 it('자막은 교수 배경의 색조를 입힌 짙은 유리에 밝은 글씨다(흐림을 못 쓰는 화면에서는 더 불투명하게)',()=>{
  const globals=readFileSync('styles/globals.css','utf8'),caption=readFileSync('components/studio/caption.module.css','utf8');
  expect(globals).toContain('--studio-caption:hsl(var(--studio-caption-tint,222 47%) 16% / .52); --studio-caption-flat:hsl(var(--studio-caption-tint,222 47%) 16% / .86);');
  expect(caption).toMatch(/\.caption \{ --studio-text:var\(--color-gray-50\);/);
  expect(caption).toContain('@media(prefers-reduced-transparency:reduce) { .caption::before { background:var(--studio-caption-flat);');
  for(const id of SHIPPED_PROFESSOR_IDS)for(const value of Object.values(professorCaptionTint(id)!))expect(value).toMatch(/^\d{1,3} \d{1,2}%$/);
  expect(professorCaptionTint('nobody')).toBeUndefined();
 });
 it('장면 표시를 누르면 목차가 열린다는 것을 알린다',()=>{
  const html=renderToStaticMarkup(bar({onScenes:noop}));
  expect(html).toContain('data-contents-toggle');expect(html).toContain('목차 열기');
  expect(renderToStaticMarkup(bar())).not.toContain('data-contents-toggle');
 });
 it('이어 듣기는 스위치로 보이고 이름은 낭독기에 남는다',()=>{
  const html=renderToStaticMarkup(<LessonNavigation admin={false} sceneBar={false} onScope={noop} player={bar()} scenes={[]} index={0} ended={false} waiting={false} onContinue={noop} onMove={noop} onComplete={noop} autoAdvance onToggleAutoAdvance={noop} completionLabel="학습 홈으로" autoLabel="추천 강의 이어 듣기"/>);
  expect(html).toContain('data-switch');expect(html).toContain('aria-label="추천 강의 이어 듣기"');expect(html).toContain('aria-pressed="true"');
 });
 it('재생 바는 색을 직접 적지 않는다',()=>{expect(css('player.module.css')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);});
});

describe('강의 화면 배치',()=>{
 const studio=css('studio.module.css'),revamp=studio.split('강의 화면 배치 개편').pop()!;
 it('넓은 화면은 맨 위 바, 왼쪽에 재생 영역과 제목 줄, 오른쪽에 강의 목록을 둔다',()=>{
  expect(revamp).toContain('grid-template-columns:minmax(0,1fr) 402px');
  expect(revamp).toMatch(/\.siteBar \{ display:flex; align-items:center; grid-column:1\/-1; grid-row:1;/);
  expect(revamp).toMatch(/\.stageColumn \{ grid-column:1; grid-row:2; border-radius:12px;/);
  expect(revamp).toMatch(/\.topbar \{ grid-column:1; grid-row:3;/);
  expect(revamp).toMatch(/\.panel \{ grid-column:2; grid-row:2\/4;/);
 });
 it('재생 도구는 재생 영역 안에 투명하게 겹쳐 뜨고, 마우스가 멈추면 사라진다',()=>{
  expect(revamp).toMatch(/\.navigation \{ position:relative; grid-column:1; grid-row:2; align-self:end;/);
  expect(revamp).toMatch(/\.navigation \{[^}]*background:linear-gradient\(to top,color-mix\(in srgb,var\(--studio-bg\) 72%,transparent\),transparent\)/);
  expect(revamp).toMatch(/@media\(hover:hover\) and \(pointer:fine\) \{\s*\.studio\[data-transport-visible="false"\] \.navigation \{ opacity:0; pointer-events:none; \}/);
  // 도구가 없을 때는 자막이 그 자리로 내려온다.
  expect(revamp).toContain('.captionSlot { bottom:calc(var(--studio-caption-dock,calc(var(--studio-dock-space) - 28px)) + 12px);');
  expect(revamp).toContain('.studio[data-transport-visible="false"]:not(:has(.navigation :focus-visible)) { --studio-caption-dock:0px; }');
  // 전체 화면에서는 자막이 화면 끝보다 위에 머물고, 도구가 뜨면 자막만 비켜 올라간다(판서는 그대로).
  expect(revamp).toContain('--studio-caption-rest:max(calc(var(--studio-dock-space) - 16px),9dvh);');
  expect(revamp).toContain('.studio[data-focus="true"] .captionSlot { bottom:calc(var(--studio-caption-rest) + 32px); }');
  expect(revamp).toContain('.studio[data-focus="true"][data-transport-visible="false"]:not(:has(.navigation :focus-visible)) .captionSlot { bottom:var(--studio-caption-rest); }');
  expect(studio).not.toContain('--studio-dock-space:0px; }\n.studio[data-focus="true"][data-transport-visible="false"] .navigation');
  // 도구가 다 사라진 뒤에 자막이 내려온다.
  expect(revamp).toContain('.captionSlot { transition-delay:200ms; }');expect(studio).toMatch(/\.navigation \{[^}]*transition:opacity 180ms ease/);
  expect(shouldAutoHideTransport(false,false)).toBe(true);expect(shouldAutoHideTransport(false,true)).toBe(false);
 });
 it('교수 배경은 재생 영역 안에만 깔린다',()=>{
  const shell=readFileSync('components/studio/StudioShell.tsx','utf8');
  expect(shell).toMatch(/className=\{styles\.stageColumn\} data-player-area[^>]*>\{background&&<StudioBackdrop/);
  expect(revamp).toContain('.stageColumn { isolation:isolate; }');
 });
 it('개편 부분은 색을 직접 적지 않는다',()=>{expect(revamp).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);expect(css('topbar.module.css')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);});
 it('넓은 화면의 오른쪽 목록은 추천 강의가 맨 위다',()=>{expect(css('sidebar.module.css')).toMatch(/\.sidebar \.route \{ order:1;[\s\S]*\.sidebar \.gains \{ order:2; \}/);});
});

describe('맨 위 바: 다른 강의로 이동',()=>{
 const course={curriculum:{id:'p',title:'팩',chapters:[{no:1,title:'수와 식',items:[{no:1,title:'수 체계',lesson_id:'a-1'},{no:2,title:'문자와 식',lesson_id:'a-2',worked:[{title:'문제풀이: 식 정리',lesson_id:'a-2w'}]}]},{no:2,title:'함수',items:[{no:3,title:'일차함수',lesson_id:'b-1'},{no:4,title:'이차함수',lesson_id:'b-2'}]}]},available:['a-1','a-2','b-2'],completed:['a-1']};
 const lessons=topBarLessons(course,'b-1');
 it('과정의 강의를 한 줄 목록으로 편다',()=>{
  expect(lessons.map(l=>l.id)).toEqual(['a-1','a-2','a-2w','b-1','b-2']);
  expect(lessons.find(l=>l.id==='b-1')).toMatchObject({label:'3강 일차함수',chapter:'함수',current:true,available:true});
  expect(lessons.find(l=>l.id==='a-2w')).toMatchObject({available:false});expect(lessons[0].completed).toBe(true);
 });
 it('검색어가 없으면 지금 단원을, 있으면 과정 전체에서 찾는다(띄어쓰기 무시, 볼 수 있는 강의 먼저)',()=>{
  expect(searchLessons(lessons,'','함수').map(l=>l.id)).toEqual(['b-1','b-2']);
  expect(searchLessons(lessons,'문자와식').map(l=>l.id)).toEqual(['a-2']);
  expect(searchLessons(lessons,'식').map(l=>l.id)).toEqual(['a-1','a-2','a-2w']);
  expect(searchLessons(lessons,'없는말')).toEqual([]);
 });
 it('학습 홈과 강의 검색 칸을 그린다',()=>{
  const html=renderToStaticMarkup(<LessonTopBar course={course} lessonId="b-1"/>);
  for(const text of ['aria-label="강의 이동"','href="/learn"','aria-label="강의 검색"','role="combobox"'])expect(html).toContain(text);
 });
});

describe('강의 중 배경음악',()=>{
 const viewer=readFileSync('components/studio/StudioViewer.tsx','utf8');
 it('장면 플레이어 밖에 있어 장면이 바뀌어도 곡이 이어진다',()=>{
  // StudioPlayer는 장면마다 새로 만들어진다(key=scene.id). 그 안에 두면 곡이 장면마다 처음부터 다시 나온다.
  expect(viewer).toMatch(/<\/StudioPlayer><\/StudioFrame>\{lessonMusic&&sound\.on&&intro==='done'&&<StudioSoundtrack /);
  expect(viewer.split('<StudioSoundtrack').length).toBe(2);
 });
 it('강의용 곡이 있으면 그것을, 없으면 도입 곡을 쓴다',()=>{
  expect(viewer).toContain('const lessonMusic=host?.bgm??host?.music;');
 });
});

describe('맨 위 바의 수강 지도',()=>{
 const course={curriculum:{id:'p',title:'뿌리깊은수학',chapters:[{no:1,title:'함수',items:[{no:1,title:'일차함수',lesson_id:'rm-21'},{no:2,title:'이차함수',lesson_id:'rm-22-1',worked:[{title:'문제풀이: 응용',lesson_id:'func-02-06'}]},{no:3,title:'수의 체계',lesson_id:'rm-01'}]}]},available:['rm-21','rm-22-1','rm-01'],completed:['rm-01'],query:'pack=p'} as never;
 const map=buildStudyMap({course,lessonId:'rm-21',hosts:{func:{professor:'리오 벨렌'}}});
 it('수강 상품과 전 과목을 담고, 지금 듣는 과목을 표시한다',()=>{
  expect(map.product).toEqual({title:'뿌리깊은수학',lessons:3,done:1});
  expect(map.subjects.map(s=>s.id)).toEqual(['basic','func','alggeo','diff','integ','linalg','multi','engmath','prob']);
  const func=map.subjects.find(s=>s.id==='func')!,basic=map.subjects.find(s=>s.id==='basic')!;
  expect(func.current).toBe(true);expect(func.professor).toBe('리오 벨렌');expect(func.lessons).toBe(2);expect(func.next).toBe('rm-22-1');
  expect(basic.current).toBe(false);expect(basic).toMatchObject({lessons:1,done:1,next:'rm-01'});
  expect(map.subjects.find(s=>s.id==='integ')).toMatchObject({lessons:0,next:undefined});
 });
 it('환승수학에서는 상품 이름을 교수와 과목으로 적고, 진도도 그 과목만 센다',()=>{
  const hosts={basic:{professor:'마렌 토브'},func:{professor:'리오 벨렌'}};
  const basic=buildStudyMap({course,lessonId:'rm-01',hosts,bySubject:true}),func=buildStudyMap({course,lessonId:'rm-21',hosts,bySubject:true});
  expect(basic.product).toEqual({title:'마렌 토브의 수학 기초',lessons:1,done:1});
  expect(func.product).toEqual({title:'리오 벨렌의 기본 함수',lessons:2,done:0});
  expect(buildStudyMap({course,lessonId:'rm-01',bySubject:true}).product.title).toBe('수학 기초');
  const html=renderToStaticMarkup(<StudyMapMenu map={basic}/>);
  expect(html).toContain('<b>마렌 토브의 수학 기초</b><small>1강 중 1강 완료</small>');expect(html).not.toContain('뿌리');
 });
 it('강의는 대단원 아래에 능력과 함께 놓이고, 열리지 않은 강의는 준비 중이다',()=>{
  const lessons=map.subjects.find(s=>s.id==='func')!.units.flatMap(u=>u.topics.flatMap(t=>t.lessons));
  expect(lessons.map(l=>l.id).sort()).toEqual(['func-02-06','rm-21','rm-22-1']);
  expect(lessons.find(l=>l.id==='rm-21')).toMatchObject({current:true,available:true});expect(lessons.find(l=>l.id==='func-02-06')!.available).toBe(false);
  expect(lessons.find(l=>l.id==='rm-21')!.abilities.length).toBeGreaterThan(0);
 });
 it('버튼은 상품 이름과 진도를 보여 주고, 펼치면 과목 탭과 과정이 나온다',()=>{
  const closed=renderToStaticMarkup(<StudyMapMenu map={map}/>);
  expect(closed).toContain('<b>뿌리깊은수학</b>');expect(closed).toContain('3강 중 1강 완료');expect(closed).toContain('aria-expanded="false"');expect(closed).not.toContain('role="dialog"');
  const html=renderToStaticMarkup(<StudyMapMenu map={map} query="pack=p" defaultOpen/>);
  expect(html).toContain('role="dialog" aria-label="수강 과정"');expect((html.match(/role="tab"/g)??[]).length).toBe(9);
  expect(html).toContain('수강 중');expect(html).toContain('href="/learn/lesson/rm-22-1?pack=p"');expect(html).toContain('다음 강의 듣기');expect(html).toContain('aria-current="page"');
  expect(html).not.toContain('href="/learn/lesson/func-02-06');
 });
});
