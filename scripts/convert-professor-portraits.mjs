// Usage: node scripts/convert-professor-portraits.mjs <input-directory>
// Input names: NN-<professor id>-<anything>.png (예: 01-maren-magical-portrait-v1.png). 원본은 건드리지 않는다.
// 출력: public/learn/professors/<id>/portrait-v1.webp — 너비 640px, 원본 비율 그대로, 확대 없음.
import sharp from 'sharp';
import { readdir, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const input = process.argv[2];
if (!input) throw new Error('Usage: node scripts/convert-professor-portraits.mjs <input-directory>');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'learn', 'professors');
const IDS = ['maren', 'rio', 'ordin', 'serin', 'isol', 'teo', 'nadia', 'kael'];
const WIDTH = 640, MAX_KB = 90, OUTPUT = 'portrait-v1.webp';

const files = await readdir(input);
for (const id of IDS) {
  const matches = files.filter(file => new RegExp(`^\\d{2}-${id}-.*\\.png$`, 'i').test(file));
  if (matches.length !== 1) throw new Error(`${id}: expected one input, found ${matches.length} (${matches.join(', ')})`);
  const source = path.join(input, matches[0]);
  const metadata = await sharp(source).metadata();
  if (Math.abs(metadata.width / metadata.height - 4 / 5) > .01) throw new Error(`${id}: expected a 4:5 portrait, got ${metadata.width}x${metadata.height}`);
  if (metadata.width < WIDTH) throw new Error(`${id}: input narrower than ${WIDTH}px; no upscaling`);
  let buffer, usedQuality;
  for (const quality of [82, 78, 74, 70, 66, 62]) {
    buffer = await sharp(source).rotate().resize({ width: WIDTH, withoutEnlargement: true }).webp({ quality }).toBuffer();
    usedQuality = quality;
    if (buffer.length <= MAX_KB * 1024) break;
  }
  if (buffer.length > MAX_KB * 1024) throw new Error(`${id}: exceeds ${MAX_KB}KB at quality ${usedQuality}`);
  const result = await sharp(buffer).metadata();
  const destination = path.join(root, id, OUTPUT);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, buffer);
  console.log(`${id}: ${matches[0]} ${metadata.width}x${metadata.height} -> /learn/professors/${id}/${OUTPUT} ${result.width}x${result.height}, ${(buffer.length / 1024).toFixed(1)}KB, quality ${usedQuality}`);
}
console.log('lib/learn/professors/portraits.ts의 경로·크기와 맞는지 확인하세요(테스트가 검사합니다).');
