// Usage: node scripts/convert-unit-thumbnails.mjs <outputs/unit-thumbnails/v1 폴더>
// 대단원 썸네일 중 manifest.json이 고른 그림만 쓴다(폴더의 다른 버전은 보지 않는다). 원본은 건드리지 않는다.
// 출력: public/learn/units/<대단원 id>-v1.webp — 960×540(16:9). 가운데 기준 최소 크롭 뒤 줄인다. 대응표: docs/review/learn-unit-thumbnails-v1.json
// 그림을 바꿀 때는 VERSION과 lib/learn/professors/assets.ts의 unitCover를 함께 올린다(브라우저에 남은 옛 그림을 피한다).
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WIDTH = 960, HEIGHT = 540, QUALITY = 82, VERSION = 1;
const input = process.argv[2];
if (!input) throw new Error('Usage: node scripts/convert-unit-thumbnails.mjs <input-directory>');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const units = new Set(JSON.parse(await readFile(path.join(repo, 'content/curricula/master.json'), 'utf8')).subjects.flatMap(subject => subject.units.map(unit => unit.id)));
const output = path.join(repo, 'public', 'learn', 'units'), records = [];
await mkdir(output, { recursive: true });
for (const { unit_id: unit, file } of JSON.parse(await readFile(path.join(input, 'manifest.json'), 'utf8'))) {
  if (!units.has(unit)) throw new Error(`${unit}: not in master.json`);
  if (path.basename(file) !== file || !file.startsWith(unit + '-thumb-v')) throw new Error(`${file}: unexpected name for ${unit}`);
  const bytes = await readFile(path.join(input, file));
  const buffer = await sharp(bytes).resize(WIDTH, HEIGHT, { fit: 'cover', withoutEnlargement: true }).webp({ quality: QUALITY, effort: 6, smartSubsample: true }).toBuffer();
  await writeFile(path.join(output, `${unit}-v${VERSION}.webp`), buffer);
  records.push({ unit, source: file, source_sha256: createHash('sha256').update(bytes).digest('hex'), url: `/learn/units/${unit}-v${VERSION}.webp`, bytes: buffer.length });
}
await writeFile(path.join(repo, 'docs', 'review', 'learn-unit-thumbnails-v1.json'), JSON.stringify({ selected_from: 'outputs/unit-thumbnails/v1/manifest.json', size: `${WIDTH}x${HEIGHT}`, quality: QUALITY, files: records }, null, 1) + '\n');
console.log(`${records.length} files, ${(records.reduce((sum, row) => sum + row.bytes, 0) / 1024 / 1024).toFixed(2)}MB, max ${(Math.max(...records.map(row => row.bytes)) / 1024).toFixed(0)}KB`);
