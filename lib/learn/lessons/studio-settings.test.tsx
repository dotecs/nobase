import {readFileSync} from 'node:fs';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {StudioSettings} from '@/components/studio/StudioSettings';

const noop=()=>{};
describe('강의 환경 설정',()=>{
 it('배경음악을 켜고 끄는 스위치와 크기 막대, 화면 밝기를 둔다',()=>{
  const html=renderToStaticMarkup(<StudioSettings theme="light" onTheme={noop} onClose={noop} music={{on:true,volume:.15,onToggle:noop,onVolume:noop}}/>);
  expect(html).toContain('강의 환경 설정');expect(html).toContain('role="switch"');expect(html).toContain('aria-checked="true"');
  expect(html).toContain('aria-valuetext="50%"');
  expect(html).toMatch(/aria-pressed="true"[^>]*>밝게/);expect(html).toMatch(/aria-pressed="false"[^>]*>어둡게/);
 });
 it('꺼 두면 크기 막대를 잠근다',()=>{
  const html=renderToStaticMarkup(<StudioSettings theme="dark" onTheme={noop} onClose={noop} music={{on:false,volume:.12,onToggle:noop,onVolume:noop}}/>);
  expect(html).toContain('aria-checked="false"');expect(html).toMatch(/<input[^>]*disabled/);
 });
 it('곡이 없는 강의에서는 배경음악 항목을 빼고 화면 밝기만 둔다',()=>{
  const html=renderToStaticMarkup(<StudioSettings theme="light" onTheme={noop} onClose={noop}/>);
  expect(html).not.toContain('배경음악');expect(html).toContain('화면 밝기');
 });
 it('음량은 설명 음성과 배경음악에 함께 걸린다',()=>{
  expect(readFileSync('components/studio/StudioViewer.tsx','utf8')).toContain('volume={sound.volume*voice.level}');
 });
 it('색은 강의 화면의 토큰만 쓴다',()=>{expect(readFileSync('components/studio/settings.module.css','utf8')).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);});
});
