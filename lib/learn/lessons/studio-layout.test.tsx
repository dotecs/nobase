import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {Transport} from '@/components/studio/Transport';
import {LessonNavigation} from '@/components/studio/LessonNavigation';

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
 it('넓은 화면은 왼쪽에 무대·재생 바·제목 줄, 오른쪽에 강의 목록을 둔다',()=>{
  expect(revamp).toContain('grid-template-columns:minmax(0,1fr) 380px');
  expect(revamp).toMatch(/\.panel \{ grid-column:2; grid-row:1\/4;/);
  expect(revamp).toMatch(/\.navigation \{ position:static; grid-column:1; grid-row:2;/);
  expect(revamp).toMatch(/\.topbar \{ grid-column:1; grid-row:3;/);
 });
 it('재생 바는 떠 있는 상자가 아니라 전체 폭 띠다',()=>{expect(revamp).toMatch(/\.navigation \{ left:0; right:0; bottom:0; transform:none; width:100%;/);});
 it('개편 부분은 색을 직접 적지 않는다',()=>{expect(revamp).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);});
 it('넓은 화면의 오른쪽 목록은 추천 강의가 맨 위다',()=>{expect(css('sidebar.module.css')).toMatch(/\.sidebar \.route \{ order:1; \}[\s\S]*\.sidebar \.gains \{ order:2; \}/);});
});
