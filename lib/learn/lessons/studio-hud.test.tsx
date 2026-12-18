import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {Transport,chapterAt} from '@/components/studio/Transport';
import {CourseSidebar} from '@/components/studio/CourseSidebar';
import {StudioIntro,introVolume,introMeta,INTRO_VOLUME} from '@/components/studio/StudioIntro';
import {outroVolume,OUTRO_SWELL,OUTRO_FADE} from '@/components/studio/sound/StudioSoundtrack';
import {StudioViewer} from '@/components/studio/StudioViewer';
import {StudioComplete} from '@/components/studio/StudioComplete';
import {parseSound,DEFAULT_SOUND,STUDIO_MUSIC_MAX} from '@/components/studio/sound/useStudioSound';
import {studioDemo} from './studio-demo';
import type {LessonRoute} from './route';

const noop=()=>{};
const bar={time:5000,total:10000,playing:false,rate:1,captions:true,onPlay:noop,onPause:noop,onSeek:noop,onRate:noop,onCaptions:noop,audio:true};
const chapters=[{time:0,title:'첫째'},{time:4000,title:'둘째'},{time:8000,title:'셋째'}];
const host={id:'p',name:'마렌 토브',subject:'수학 기초',portrait:{src:'/learn/professors/p/portrait-v1.webp',width:600,height:800},music:'/learn/professors/p/intro-v1.mp3'};
const route:LessonRoute={personal:true,goal:{id:'g',label:'이차함수 최적값',remaining:7},
 gains:[{id:'a',label:'수직선 읽기',state:'done'},{id:'b',label:'거리로 절댓값 읽기',state:'repair'},{id:'c',label:'절댓값 방정식 풀기',state:'new'}],
 cards:[{lessonId:'rm-02',title:'부등식의 기초',abilities:['부등식 풀기'],reason:{kind:'repair',text:'부등식 풀기에서 막혔어요. 이것부터 다시 잡아요'},available:true},{lessonId:'rm-03',title:'절댓값 방정식',abilities:['거리로 해 구하기'],reason:{kind:'next',text:'방금 배운 거리 다음에 바로 이어져요'},available:false}],
 skipped:[{lessonId:'rm-04',title:'건너뛴 강의'}]};

describe('재생 바',()=>{
 it('지금 장면을 "02 / 03"으로 보여 주고 진행 막대는 하나다',()=>{
  const html=renderToStaticMarkup(<Transport {...bar} chapters={chapters}/>);
  expect(html).toContain('02 / 03');expect((html.match(/type="range"/g)??[])).toHaveLength(1);expect(html).not.toContain('배경음악');
 });
 it('장면이 하나뿐이면 장면 표시를 뺀다',()=>{expect(renderToStaticMarkup(<Transport {...bar} chapters={[chapters[0]]}/>)).not.toContain(' / 01');});
 it('재생 바에는 배경음악 버튼이 없다(강의 환경 설정으로 옮겼다)',()=>{
  const html=renderToStaticMarkup(<Transport {...bar} voice={{muted:false,level:1,onToggle:noop,onVolume:noop}}/>);
  expect(html).not.toContain('배경음악');expect(html).toContain('aria-label="음량 켜기/끄기"');
 });
 it('재생 위치로 장면 번호를 고른다',()=>{expect([0,3999,4000,9000].map(time=>chapterAt(chapters,time))).toEqual([0,0,1,2]);});
});

describe('배경음악 설정',()=>{
 it('저장값이 없거나 깨졌으면 기본값(켜짐, 12%)이고 음량은 30%를 넘지 않는다',()=>{
  expect(parseSound(null)).toEqual(DEFAULT_SOUND);expect(parseSound('{')).toEqual(DEFAULT_SOUND);expect(DEFAULT_SOUND).toEqual({on:true,volume:.12});
  expect(parseSound('{"on":false,"volume":0.9}')).toEqual({on:false,volume:STUDIO_MUSIC_MAX});
 });
});

describe('왼쪽 패널 — 지금 필요한 강의',()=>{
 const html=renderToStaticMarkup(<CourseSidebar lesson={studioDemo} time={25} total={100} host={host} route={route} diagnosticHint/>);
 it('교수, 얻는 능력과 내 상태, 이유가 달린 추천 카드를 보여 준다',()=>{
  for(const text of ['마렌 토브','이 강의로 얻는 능력','할 수 있어요','보강 필요','지금 필요한 강의','다음은 이 강의','부등식의 기초','이것부터 다시 잡아요','1개 강의는 건너뛰었어요'])expect(html).toContain(text);
  // 목록 위의 제목과 목표 줄은 덜어 냈다(2026-12-14 대표 지시). 구역 이름은 낭독기용으로만 남는다.
  expect(html).not.toContain('<h3>지금 필요한 강의</h3>');expect(html).not.toContain('남은 능력 7개');
  expect(html).toContain('href="/learn/lesson/rm-02"');expect((html.match(/다음은 이 강의/g)??[])).toHaveLength(1);
 });
 it('카드에 강 번호를 붙이지 않고, 준비 중인 강의는 누를 수 없다',()=>{
  expect(html).not.toMatch(/\d+강/);expect(html).not.toContain('href="/learn/lesson/rm-03"');expect(html).toContain('강의 준비 중');
 });
 it('판정 자료가 있으면 진단 안내를 빼고, 없으면 상태 대신 진단 안내를 보여 준다',()=>{
  expect(html).not.toContain('진단하면');
  const plain=renderToStaticMarkup(<CourseSidebar lesson={studioDemo} host={host} route={{...route,personal:false}} diagnosticHint/>);
  expect(plain).toContain('진단하면 건너뛸 강의를 알려 드려요');expect(plain).not.toContain('보강 필요');
 });
 it('추천이 없으면 지금까지처럼 학습 목표를 보여 준다',()=>{
  const plain=renderToStaticMarkup(<CourseSidebar lesson={studioDemo} time={25} total={100}/>);
  expect(plain).not.toContain('지금 필요한 강의');expect(plain).toContain('aria-label="강 전체 진행률"');
 });
});

describe('도입 화면',()=>{
 it('교수 표지와 강의 시작, 건너뛰기를 보여 준다',()=>{
  const html=renderToStaticMarkup(<StudioIntro host={host} title="절댓값과 거리" goal="거리로 이해해요" meta={introMeta(700000)} seconds={10} music onDone={noop}/>);
  for(const text of ['수학 기초 · 마렌 토브','절댓값과 거리','강의 시작','건너뛰기','11분 40초','data-studio-intro-music','portrait-v1.webp'])expect(html).toContain(text);
  expect(html).not.toMatch(/autoPlay|autoplay/);expect(html).not.toContain('장면');
 });
 it('강의 커버가 있으면 배경으로 깔고, 없으면 스튜디오 바탕을 쓴다',()=>{
  const props={title:'t',meta:'m',seconds:10,music:true,onDone:noop};
  const withCover=renderToStaticMarkup(<StudioIntro {...props} host={{...host,cover:{src:'/learn/professors/p/cover-v1.webp',width:1664,height:936}}}/>);
  expect(withCover).toContain('data-cover="true"');expect(withCover).toContain('cover-v1.webp');
  const plain=renderToStaticMarkup(<StudioIntro {...props} host={host}/>);
  expect(plain).toContain('data-cover="false"');expect(plain).not.toContain('cover-v1.webp');
 });
 it('곡은 0.4초에 올리고 마지막 1.5초에 내린다',()=>{
  expect(introVolume(0,10)).toBe(0);expect(introVolume(.2,10)).toBeCloseTo(INTRO_VOLUME/2);expect(introVolume(5,10)).toBe(INTRO_VOLUME);expect(introVolume(9.25,10)).toBeCloseTo(INTRO_VOLUME/2);expect(introVolume(10,10)).toBe(0);
 });
 it('길이를 분·초로 적는다',()=>{expect(introMeta(45000)).toBe('45초');expect(introMeta(120000)).toBe('2분');expect(introMeta(293000)).toBe('4분 53초');});
 it('서버가 그린 첫 화면에는 도입 화면도 배경음악도 없다(재생 위치를 안 뒤에 띄운다)',()=>{
  const html=renderToStaticMarkup(<StudioViewer lesson={studioDemo} host={host} route={route}/>);
  expect(html).not.toContain('강의 도입');expect(html).not.toContain('data-studio-music');expect(html).toContain('수학 기초 · 마렌 토브');expect(html).toContain('추천 강의 이어 듣기');
 });
});

describe('끝 화면',()=>{
 it('추천의 첫 강의와 이유를 다음 강의 위에 보여 준다',()=>{
  const html=renderToStaticMarkup(<StudioComplete open seen={1} total={1} elapsed={1000} gaps={[]} next={{href:'/learn/lesson/rm-02?autoplay=1',label:'추천 강의로',lessonId:'rm-02'}} onClose={noop} onProceed={async()=>{}} recommend={{title:'부등식의 기초',reason:'이것부터 다시 잡아요'}}/>);
  for(const text of ['data-completion-recommend','부등식의 기초','이것부터 다시 잡아요','추천 강의로'])expect(html).toContain(text);
 });
});

describe('스타일 기준',()=>{
 it('새 스타일도 색을 직접 적지 않고 토큰만 쓴다',()=>{
  for(const file of ['intro.module.css','sidebar.module.css','player.module.css','complete.module.css'])expect(readFileSync('components/studio/'+file,'utf8').split('/* 추천 패널').pop()).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
 });
 it('자막 자리는 두 줄로 고정하고 끄면 돌려준다',()=>{
  const css=readFileSync('components/studio/studio.module.css','utf8');expect(css).toContain('max(80px,var(--studio-caption-height,80px))');expect(css).toContain('.studio[data-captions="false"] .stage');
 });
});
it('ends the lesson music with a small swell and a slow fade instead of a cut',()=>{
 expect(outroVolume(0,.12)).toBeCloseTo(.12);expect(outroVolume(OUTRO_SWELL,.12)).toBeCloseTo(.216);expect(outroVolume(OUTRO_SWELL/2,.12)).toBeGreaterThan(.12);
 expect(outroVolume(OUTRO_SWELL+OUTRO_FADE/2,.12)).toBeLessThan(.12);expect(outroVolume(OUTRO_SWELL+OUTRO_FADE,.12)).toBe(0);expect(outroVolume(OUTRO_SWELL,.9)).toBe(1);
});
