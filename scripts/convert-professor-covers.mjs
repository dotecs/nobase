// Usage: node scripts/convert-professor-covers.mjs <outputs/professor-backgrounds/v1 폴더>
// 대표가 고른 과목별 강의 커버 8장만 쓴다(아래 SELECTED). 폴더의 다른 버전은 보지 않는다. 원본은 건드리지 않는다.
// 출력: public/learn/professors/<id>/cover-v1.webp — 1664×936(16:9). 가운데 기준 최소 크롭, 확대·보정 없음.
//   장당 300KB 이하가 되도록 품질을 92에서 내린다. 76 밑으로 내려가야 하면 멈추고 보고한다(격자·유리·붓 질감 보호).
// 대응표: docs/review/learn-professor-covers-v1.json
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SELECTED = [
  '01-maren-basic-cover-v7.png', '02-rio-func-cover-v3.png', '03-ordin-alggeo-cover-v1.png', '04-serin-diff-cover-v1.png',
  '05-isol-integ-cover-v1.png', '06-teo-linalg-cover-v7.png', '07-nadia-multi-cover-v2.png', '08-kael-engmath-cover-v1.png',
];
const SUBJECT = { maren: 'basic', rio: 'func', ordin: 'alggeo', serin: 'diff', isol: 'integ', teo: 'linalg', nadia: 'multi', kael: 'engmath' };
const WIDTH = 1664, HEIGHT = 936, MAX_BYTES = 300 * 1024, QUALITIES = [92, 90, 88, 85, 82, 79, 76], OUTPUT = 'cover-v1.webp';

const input = process.argv[2];
if (!input) throw new Error('Usage: node scripts/convert-professor-covers.mjs <input-directory>');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const records = [];
for (const file of SELECTED) {
  const [, id, subject] = /^\d{2}-([a-z]+)-([a-z]+)-cover-v\d+\.png$/.exec(file) ?? [];
  if (SUBJECT[id] !== subject) throw new Error(`${file}: ${id} teaches ${SUBJECT[id]}, not ${subject}`);
  const bytes = await readFile(path.join(input, file)), meta = await sharp(bytes).metadata();
  if (meta.width < WIDTH || meta.height < HEIGHT) throw new Error(`${file}: smaller than ${WIDTH}x${HEIGHT}; no upscaling`);
  const crop = { left: Math.floor((meta.width - WIDTH) / 2), top: Math.floor((meta.height - HEIGHT) / 2), width: WIDTH, height: HEIGHT };
  let buffer, quality;
  for (quality of QUALITIES) {
    buffer = await sharp(bytes).extract(crop).webp({ quality, effort: 6, smartSubsample: true }).toBuffer();
    if (buffer.length <= MAX_BYTES) break;
  }
  if (buffer.length > MAX_BYTES) throw new Error(`${file}: still ${(buffer.length / 1024).toFixed(1)}KB at quality ${quality}; not compressing further`);
  const destination = path.join(repo, 'public', 'learn', 'professors', id, id === 'teo' ? 'cover-v2.webp' : OUTPUT);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, buffer);
  records.push({ professor: id, subject, source: file, source_size: `${meta.width}x${meta.height}`, source_sha256: createHash('sha256').update(bytes).digest('hex'),
    crop, output: `public/learn/professors/${id}/${id === 'teo' ? 'cover-v2.webp' : OUTPUT}`, url: `/learn/professors/${id}/${id === 'teo' ? 'cover-v2.webp' : OUTPUT}`, quality, bytes: buffer.length });
  console.log(`${file} ${meta.width}x${meta.height} -> /learn/professors/${id}/${id === 'teo' ? 'cover-v2.webp' : OUTPUT} ${WIDTH}x${HEIGHT} q${quality} ${(buffer.length / 1024).toFixed(1)}KB`);
}
await writeFile(path.join(repo, 'docs', 'review', 'learn-professor-covers-v1.json'), JSON.stringify({ selected_from: 'outputs/professor-backgrounds/v1', files: records }, null, 1) + '\n');
