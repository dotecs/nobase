import {describe, expect, it} from 'vitest';
import {ICON_BACKGROUND, isFramePixel, validateIcon} from '../../../scripts/ability-icons-validate.mjs';

function fixture() {
 const frame = new Uint8Array(32 * 32 * 4);
 for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
  frame.set(isFramePixel(x, y) ? [27, 27, 34, 255] : ICON_BACKGROUND, (y * 32 + x) * 4);
 }
 const pixels = frame.slice();
 pixels.set([255, 210, 63, 255], (16 * 32 + 16) * 4);
 return {id: 'a.test.01', width: 32, height: 32, pixels, frame, knownIds: ['a.test.01']};
}

describe('도트 아이콘 순수 픽셀 검사', () => {
 it('32×32·공통 틀·24색 이하·비어 있지 않은 그림은 통과한다', () => {
  expect(validateIcon(fixture())).toEqual([]);
 });
 it('원본 크기가 다르면 거부한다', () => {
  expect(validateIcon({...fixture(), width: 31})).toContain('dimensions');
 });
 it('능력 목록에 없는 파일 이름을 거부한다', () => {
  expect(validateIcon({...fixture(), id: 'a.unknown.01'})).toContain('unknown_id');
 });
 it('공통 틀의 한 픽셀이라도 다르면 거부한다', () => {
  const input = fixture(); input.pixels[0] = 0;
  expect(validateIcon(input)).toContain('frame');
 });
 it('그림판의 빈 바탕을 거부한다', () => {
  const input = fixture(); input.pixels = input.frame.slice();
  expect(validateIcon(input)).toContain('empty');
 });
 it('불투명 색이 24개를 넘으면 거부한다', () => {
  const input = fixture();
  for (let x = 2; x < 29; x++) input.pixels.set([x, 1, 2, 255], (8 * 32 + x) * 4);
  expect(validateIcon(input)).toContain('palette');
 });
 it('투명 픽셀의 RGB 차이는 색 수에 세지 않는다', () => {
  const input = fixture();
  for (let x = 2; x < 29; x++) input.pixels.set([x, 1, 2, 0], (8 * 32 + x) * 4);
  expect(validateIcon(input)).toEqual([]);
 });
 it('틀은 네 변 두 픽셀이며 가운데 28×28은 그림판이다', () => {
  expect(isFramePixel(1, 16)).toBe(true); expect(isFramePixel(30, 16)).toBe(true);
  expect(isFramePixel(2, 2)).toBe(false); expect(isFramePixel(29, 29)).toBe(false);
 });
});
