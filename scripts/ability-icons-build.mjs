import {readFile, readdir, mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';
import {generateIcons} from './ability-icons.mjs';
import {validateIcon, ICON_SCALE} from './ability-icons-validate.mjs';

async function pixels(path) {
 return sharp(path).ensureAlpha().raw().toBuffer({resolveWithObject: true});
}

export async function buildAbilityIcons(root = process.cwd()) {
 const source = resolve(root, 'design/ability-icons');
 const target = resolve(root, 'public/learn/abilities');
 const {abilities} = JSON.parse(await readFile(resolve(root, 'content/curricula/abilities.json'), 'utf8'));
 const frame = await pixels(resolve(source, '_frame.png'));
 if (frame.info.width !== 32 || frame.info.height !== 32) throw new Error('공통 틀은 32×32여야 합니다.');
 const files = (await readdir(source)).filter(name => !name.startsWith('_') && name.toLowerCase().endsWith('.png')).sort();
 if (!files.length) throw new Error('빌드할 원본 아이콘이 없습니다.');
 const ready = [];
 for (const name of files) {
  const decoded = await pixels(resolve(source, name));
  const errors = validateIcon({id: name.slice(0, -4), width: decoded.info.width, height: decoded.info.height,
   pixels: decoded.data, frame: frame.data, knownIds: abilities.map(a => a.id)});
  if (errors.length) throw new Error(name + ': ' + errors.join(', '));
  ready.push({name, ...decoded});
 }
 // 모든 원본을 먼저 검증한다. 실패한 입력으로 기존 최종 파일을 덮어쓰지 않는다.
 await mkdir(target, {recursive: true});
 let bytes = 0;
 for (const item of ready) {
  const file = item.name.slice(0, -4) + '.webp';
  const output = await sharp(item.data, {raw: {width: 32, height: 32, channels: 4}})
   .resize(32 * ICON_SCALE, 32 * ICON_SCALE, {kernel: 'nearest'})
   .webp({lossless: true, effort: 6}).toFile(resolve(target, file));
  bytes += output.size;
  console.log(file + ': 512×512 / ' + output.size + ' bytes');
 }
 console.log('합계: ' + ready.length + '장 / ' + bytes + ' bytes');
 return generateIcons(root);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
 buildAbilityIcons().then(code => {process.exitCode = code;}).catch(error => {console.error(error.message); process.exitCode = 1;});
}
