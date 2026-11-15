// 표준 성취 능력(content/curricula/abilities.json)을 사람이 읽는 문서로 만든다.
//   node scripts/abilities-doc.mjs
// 문서는 결과물이다. 능력을 고칠 때는 abilities.json과 ability-links.json을 고치고 이 스크립트를 다시 돌린다.
import { readFile, writeFile, readdir } from 'node:fs/promises';

const json = async path => JSON.parse(await readFile(path, 'utf8'));
const master = await json('content/curricula/master.json');
const { abilities } = await json('content/curricula/abilities.json');
const links = await json('content/curricula/ability-links.json');

const byTopic = new Map();
for (const ability of abilities) byTopic.set(ability.topic, [...(byTopic.get(ability.topic) ?? []), ability]);
const lessonsOf = new Map();
for (const [lesson, ids] of Object.entries(links.lessons)) for (const id of ids) lessonsOf.set(id, [...(lessonsOf.get(id) ?? []), lesson]);

let out = '# 편입 수학 성취 능력 체계\n\n';
out += '이 문서는 `scripts/abilities-doc.mjs`가 만든 결과물입니다. 고칠 때는 `content/curricula/abilities.json`을 고치고 스크립트를 다시 돌립니다.\n\n';
out += '- 4단 체계: 대분류(과목) → 중분류(단원) → 소분류(주제) → 세분류(성취 능력).\n';
out += '- 대분류·중분류·소분류는 `content/curricula/master.json`을 따릅니다. "단원 종합"은 새 능력이 아니라서 뺐습니다.\n';
out += '- 능력 번호는 `a.<주제 key>.<순번>`입니다. 팩과 무관하고, 단원이나 주제가 늘어나도 바뀌지 않습니다.\n';
out += '- 번호 뒤 괄호는 그 능력을 다루는 강의입니다.\n\n';
out += '## 요약\n\n| 대분류 | 중분류 | 소분류 | 세분류 | 강의가 있는 세분류 |\n|---|---|---|---|---|\n';
const total = [0, 0, 0, 0];
const rows = master.subjects.map((subject, i) => {
  const topics = subject.units.flatMap(unit => unit.topics).filter(topic => byTopic.has(topic.key));
  const items = topics.flatMap(topic => byTopic.get(topic.key));
  const taught = items.filter(item => lessonsOf.has(item.id)).length;
  [subject.units.length, topics.length, items.length, taught].forEach((n, k) => { total[k] += n; });
  return `| ${i + 1}. ${subject.title}${subject.optional ? ' (선택)' : ''} | ${subject.units.length} | ${topics.length} | ${items.length} | ${taught} |`;
});
out += rows.join('\n') + `\n| **합계** | **${total[0]}** | **${total[1]}** | **${total[2]}** | **${total[3]}** |\n`;

master.subjects.forEach((subject, i) => {
  out += `\n## ${i + 1}. ${subject.title}\n`;
  subject.units.forEach((unit, j) => {
    out += `\n### ${i + 1}-${j + 1}. ${unit.title}\n`;
    for (const topic of unit.topics) {
      const items = byTopic.get(topic.key);
      if (!items) continue;
      out += `\n#### ${topic.title}\n\n`;
      for (const item of items) out += `- \`${item.id}\` ${item.text}${lessonsOf.has(item.id) ? ` (${lessonsOf.get(item.id).join(', ')})` : ''}\n`;
    }
  });
});

out += '\n## 부록 1. 옛 능력 번호와의 대응\n\n옛 능력 목록(`content/learn/packs/<출처>/abilities.yaml`)의 번호가 표준 능력의 어느 항목에 해당하는지입니다.\n';
for (const [source, map] of Object.entries(links.legacy)) {
  const actions = new Map(); let current;
  for (const line of (await readFile(`content/learn/packs/${source}/abilities.yaml`, 'utf8')).split(/\r?\n/)) {
    const id = line.match(/^- id: (.+)$/); const action = line.match(/^  action: (.+)$/);
    if (id) current = id[1]; else if (action) actions.set(current, action[1]);
  }
  out += `\n### ${source}\n\n| 옛 번호 | 내용 | 표준 능력 |\n|---|---|---|\n`;
  for (const [id, ids] of Object.entries(map)) out += `| ${id} | ${(actions.get(id) ?? '').replaceAll('|', '/')} | ${ids.map(x => `\`${x}\``).join(', ')} |\n`;
}

out += '\n## 부록 2. 팩이 다루는 범위\n\n팩은 강의 목록만 정합니다. 팩이 다루는 능력은 그 강의들에서 따라 나옵니다.\n\n| 팩 | 강의 | 다루는 능력 |\n|---|---|---|\n';
for (const name of (await readdir('content/packs')).filter(name => name.endsWith('.json')).sort()) {
  const pack = await json(`content/packs/${name}`);
  const lessons = pack.chapters.flatMap(chapter => chapter.items.flatMap(item => [item.lesson_id, ...(item.worked ?? []).map(worked => worked.lesson_id)])).filter(Boolean);
  const covered = new Set(lessons.flatMap(id => links.lessons[id] ?? []));
  out += `| ${pack.title} (\`${pack.id}\`) | ${lessons.length} | ${covered.size} |\n`;
}

await writeFile('docs/transfer-math-achievement-map.md', out);
console.log(`능력 ${abilities.length}개, 강의가 있는 능력 ${total[3]}개 → docs/transfer-math-achievement-map.md`);
