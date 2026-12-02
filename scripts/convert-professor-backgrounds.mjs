// Usage: node scripts/convert-professor-backgrounds.mjs <lecture-backgrounds-32-manifest.json>
// manifest의 files 배열에 적힌 PNG만 쓴다(폴더의 다른 시안은 보지 않는다). 원본은 건드리지 않는다.
// 입력 이름: NN-<교수 id>-<과목 id>-bg-<landscape|portrait>-<light|dark>-v<n>.png
// 출력: public/learn/professors/<id>/bg-<landscape|portrait>-<light|dark>-v1.webp
//   가로 1664×936(16:9), 세로 936×1664(9:16). 정비율에 맞추는 가운데 기준 최소 크롭만 하고 확대·보정은 하지 않는다.
//   장당 300KB 이하가 되도록 품질을 90에서 내린다. 70 밑으로 내려가야 하면 멈추고 보고한다.
// 대응표: docs/review/learn-professor-backgrounds-v1.json (원본 → 배포 파일 → URL, 원본 sha256)
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const manifestPath = process.argv[2];
if (!manifestPath) throw new Error('Usage: node scripts/convert-professor-backgrounds.mjs <manifest.json>');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SUBJECT = { maren: 'basic', rio: 'func', ordin: 'alggeo', serin: 'diff', isol: 'integ', teo: 'linalg', nadia: 'multi', kael: 'engmath' };
const SIZE = { landscape: [1664, 936], portrait: [936, 1664] };
const MAX_BYTES = 300 * 1024, QUALITIES = [90, 86, 82, 78, 74, 70], OUT_VERSION = 'v1';

const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
if (manifest.files?.length !== 32) throw new Error(`expected 32 files, found ${manifest.files?.length}`);
const records = [], seen = new Set();
for (const entry of manifest.files) {
  const match = /^\d{2}-([a-z]+)-([a-z]+)-bg-(landscape|portrait)-(light|dark)-v(\d+)\.png$/.exec(entry.file);
  if (!match) throw new Error(`unexpected name: ${entry.file}`);
  const [, id, subject, orientation, theme, sourceVersion] = match;
  if (SUBJECT[id] !== subject) throw new Error(`${entry.file}: ${id} teaches ${SUBJECT[id]}, not ${subject}`);
  if (entry.kind !== `bg-${orientation}-${theme}`) throw new Error(`${entry.file}: kind ${entry.kind} does not match the name`);
  const key = `${id}/${orientation}-${theme}`;
  if (seen.has(key)) throw new Error(`duplicate ${key}`);
  seen.add(key);
  const source = path.join(path.dirname(path.resolve(manifestPath)), entry.file);
  const bytes = await readFile(source), meta = await sharp(bytes).metadata();
  if (meta.width !== entry.width || meta.height !== entry.height) throw new Error(`${entry.file}: manifest says ${entry.width}x${entry.height}, file is ${meta.width}x${meta.height}`);
  const [width, height] = SIZE[orientation];
  if (meta.width < width || meta.height < height) throw new Error(`${entry.file}: smaller than ${width}x${height}; no upscaling`);
  const left = Math.floor((meta.width - width) / 2), top = Math.floor((meta.height - height) / 2);
  let buffer, quality;
  for (quality of QUALITIES) {
    buffer = await sharp(bytes).extract({ left, top, width, height }).webp({ quality, effort: 6, smartSubsample: true }).toBuffer();
    if (buffer.length <= MAX_BYTES) break;
  }
  if (buffer.length > MAX_BYTES) throw new Error(`${entry.file}: still ${(buffer.length / 1024).toFixed(1)}KB at quality ${quality}; not compressing further`);
  const name = `bg-${orientation}-${theme}-${OUT_VERSION}.webp`, destination = path.join(repo, 'public', 'learn', 'professors', id, name);
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, buffer);
  const field = orientation === 'landscape' ? theme : `portrait_${theme}`;
  records.push({ professor: id, subject, field, source: entry.file, source_version: `v${sourceVersion}`, source_size: `${meta.width}x${meta.height}`,
    source_sha256: createHash('sha256').update(bytes).digest('hex'), crop: { left, top, width, height }, output: `public/learn/professors/${id}/${name}`,
    url: `/learn/professors/${id}/${name}`, quality, bytes: buffer.length });
  console.log(`${entry.file} ${meta.width}x${meta.height} -> /learn/professors/${id}/${name} ${width}x${height} q${quality} ${(buffer.length / 1024).toFixed(1)}KB`);
}
await writeFile(path.join(repo, 'docs', 'review', 'learn-professor-backgrounds-v1.json'), JSON.stringify({ manifest: path.basename(manifestPath), manifest_date: manifest.date, files: records }, null, 1) + '\n');
console.log('대응표: docs/review/learn-professor-backgrounds-v1.json');
