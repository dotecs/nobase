export const ICON_BACKGROUND = [41, 72, 59, 255];
export const ICON_SIZE = 32;
export const ICON_SCALE = 16;

export function isFramePixel(x, y) {
 return x < 2 || y < 2 || x >= 30 || y >= 30;
}

// RGBA 배열만 받아 파일·이미지 라이브러리 없이 판정한다.
export function validateIcon({id, width, height, pixels, frame, knownIds}) {
 const errors = [];
 if (!knownIds.includes(id)) errors.push('unknown_id');
 if (width !== ICON_SIZE || height !== ICON_SIZE || pixels.length !== 32 * 32 * 4) {
  errors.push('dimensions');
  return errors;
 }
 if (frame.length !== pixels.length) return [...errors, 'frame'];
 const colors = new Set();
 let frameChanged = false, painted = false;
 for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
  const offset = (y * 32 + x) * 4;
  const rgba = Array.from(pixels.slice(offset, offset + 4));
  if (rgba[3]) colors.add(rgba.join(','));
  if (isFramePixel(x, y)) {
   if (rgba.some((v, i) => v !== frame[offset + i])) frameChanged = true;
  } else if (rgba[3] && rgba.some((v, i) => v !== ICON_BACKGROUND[i])) painted = true;
 }
 if (frameChanged) errors.push('frame');
 if (colors.size > 24) errors.push('palette');
 if (!painted) errors.push('empty');
 return errors;
}
