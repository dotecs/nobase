// 환승안내소 교차표 2차 자료를 앱이 읽는 자리로 옮긴다.
//
//   node scripts/transferdesk/build-crosstab-batch2.mjs [자료 폴더]
//
// 자료 폴더의 기본값은 ../nobase/docs/marketing/content/transferdesk-data 이다(git에 없는 폴더).
// 읽는 것: batch2/*.csv, batch2-supplement/<학교>/{competition,sources}.csv
// 쓰는 것: content/transferdesk/crosstab/batch2/{sources,requirements,quota,competition,pending}.csv
// 1차 자료(content/transferdesk/crosstab/*.csv)는 읽지도 쓰지도 않는다.
//
// 검수에서 고친 칸은 content/transferdesk/crosstab/review/corrections.json 에,
// 공개를 미룬 줄은 review/holds.json 에 적는다. 이 스크립트가 두 파일을 원본에 덧입힌다.
// 원본 폴더는 고치지 않는다. 다시 돌리면 같은 결과가 나온다.
import fs from 'node:fs';
import path from 'node:path';

const repo = process.cwd();
const dataDir = path.resolve(process.argv[2] ?? path.join(repo, '../nobase/docs/marketing/content/transferdesk-data'));
const outDir = path.join(repo, 'content/transferdesk/crosstab/batch2');
const reviewDir = path.join(repo, 'content/transferdesk/crosstab/review');
const VERIFIED = '그림 대조함';

function parse(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/^﻿/, '');
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else quoted = false; } else cell += ch; }
    else if (ch === '"' && cell === '') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); cell = ''; if (row.length > 1 || row[0] !== '') rows.push(row); row = []; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift();
  return { head, rows: rows.map((values, i) => { if (values.length !== head.length) throw new Error(`${file} ${i + 2}줄: 칸 수가 다름`); return Object.fromEntries(head.map((name, j) => [name, values[j]])); }) };
}
const quote = value => /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
const write = (name, head, rows) => fs.writeFileSync(path.join(outDir, name), [head.join(','), ...rows.map(row => head.map(key => quote(row[key] ?? '')).join(','))].join('\n') + '\n');
const readJson = name => { const file = path.join(reviewDir, name); return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []; };
const matches = (row, match) => Object.entries(match).every(([key, value]) => row[key] === value);

const files = Object.fromEntries(['sources', 'requirements', 'quota', 'competition'].map(name => [name, parse(path.join(dataDir, 'batch2', `${name}.csv`))]));
// 보완본: 경쟁률과 출처만 있다. 같은 열쇠의 줄이 이미 있으면 멈춘다.
const supplementRoot = path.join(dataDir, 'batch2-supplement');
const supplements = fs.existsSync(supplementRoot) ? fs.readdirSync(supplementRoot).filter(name => fs.existsSync(path.join(supplementRoot, name, 'competition.csv'))) : [];
const key = row => [row.school, row.campus, row.year, row.admission_type, row.college, row.unit].join('|');
for (const name of supplements) {
  const competition = parse(path.join(supplementRoot, name, 'competition.csv')), sources = parse(path.join(supplementRoot, name, 'sources.csv'));
  const have = new Set(files.competition.rows.map(key)), haveSource = new Set(files.sources.rows.map(row => row.source_id));
  for (const row of competition.rows) { if (have.has(key(row))) throw new Error(`보완본 ${name}: 이미 있는 줄 ${key(row)}`); files.competition.rows.push(row); }
  for (const row of sources.rows) { if (haveSource.has(row.source_id)) throw new Error(`보완본 ${name}: 이미 있는 출처 ${row.source_id}`); files.sources.rows.push(row); }
}

// 검수에서 고친 칸. old 값이 원본과 다르면 멈춘다(원본이 바뀌었거나 기록이 틀린 것).
const corrections = readJson('corrections.json');
for (const fix of corrections) {
  const name = fix.file.replace(/^.*\//, '').replace('.csv', '');
  const hits = files[name].rows.filter(row => matches(row, fix.match));
  if (hits.length !== 1) throw new Error(`고침 기록이 ${hits.length}줄에 걸림: ${JSON.stringify(fix.match)}`);
  if (hits[0][fix.column] !== fix.old) throw new Error(`고침 기록의 이전 값이 원본과 다름: ${JSON.stringify(fix.match)} ${fix.column} 원본 "${hits[0][fix.column]}" 기록 "${fix.old}"`);
  hits[0][fix.column] = fix.new;
}

// 공개를 미루는 줄: 그림과 대조하지 못한 줄(confidence)과 holds.json에 적은 줄.
const holds = readJson('holds.json');
const pending = [];
for (const name of ['requirements', 'quota', 'competition']) {
  const keep = [];
  for (const row of files[name].rows) {
    const hold = holds.find(item => item.file.replace(/^.*\//, '').replace('.csv', '') === name && matches(row, item.match));
    const reason = hold ? hold.reason : row.confidence !== VERIFIED ? `근거 그림과 대조하지 못함(${row.confidence})` : '';
    if (reason) pending.push({ file: name, school: row.school, campus: row.campus, year: row.year, admission_type: row.admission_type, college: row.college, unit: row.unit, source_id: row.source_id, page: row.page, reason });
    else keep.push(row);
  }
  files[name].rows = keep;
}
for (const hold of holds) if (!pending.some(row => row.file === hold.file.replace(/^.*\//, '').replace('.csv', '') && matches(row, hold.match))) throw new Error(`보류 기록에 걸리는 줄이 없음: ${JSON.stringify(hold.match)}`);

fs.mkdirSync(outDir, { recursive: true });
for (const name of ['sources', 'requirements', 'quota', 'competition']) write(`${name}.csv`, files[name].head, files[name].rows);
write('pending.csv', ['file', 'school', 'campus', 'year', 'admission_type', 'college', 'unit', 'source_id', 'page', 'reason'], pending);
const count = name => files[name].rows.length;
console.log(`sources ${count('sources')} · requirements ${count('requirements')} · quota ${count('quota')} · competition ${count('competition')} · pending ${pending.length} · corrections ${corrections.length} · supplements ${supplements.join(', ') || '없음'}`);
