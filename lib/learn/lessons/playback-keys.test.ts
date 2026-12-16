import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {spaceTogglesPlayback,stageClickToggles} from './playback-keys';
/** 선택자 목록에 tag가 들어 있으면 그 요소 안에서 누른 것으로 친다. */
const on=(tag:string)=>({closest:(selector:string)=>selector.split(',').includes(tag)?{}:null});
describe('스페이스와 무대 누르기로 재생/일시정지',()=>{
 it('빈 곳, 진행 막대, 마우스로 누르고 남은 버튼 초점에서는 스페이스로 재생을 여닫는다',()=>{
  for(const tag of ['body','input[type="range"]','button','select'])expect(spaceTogglesPlayback(on(tag),false)).toBe(true);
 });
 it('키보드로 간 버튼은 그 버튼을 누르게 두고, 글자 칸과 대화 상자에서는 쓰지 않는다',()=>{
  expect(spaceTogglesPlayback(on('button'),true)).toBe(false);
  for(const tag of ['input:not([type="range"])','textarea','dialog','[role="dialog"]'])expect(spaceTogglesPlayback(on(tag),false)).toBe(false);
 });
 it('무대의 빈 곳을 누른 것만 센다. 버튼·보기·개념 카드와 끌어서 고른 것은 뺀다',()=>{
  expect(stageClickToggles(on('div'),0)).toBe(true);
  expect(stageClickToggles(on('div'),40)).toBe(false);
  for(const tag of ['button','a','input','label','[role="button"]'])expect(stageClickToggles(on(tag),0)).toBe(false);
 });
 it('음성 주소를 한 번만 새로 받고 마는 일이 없고, 못 받으면 화면에 알린다',()=>{
  const player=readFileSync('components/studio/StudioPlayer.tsx','utf8');
  expect(player).toContain('AUDIO_REFRESH_GAP_MS');
  expect(player).toContain("else setVoiceLost('failed')");
  expect(readFileSync('components/studio/StudioViewer.tsx','utf8')).toContain('reference={<>{voiceNotice}');
 });
});
