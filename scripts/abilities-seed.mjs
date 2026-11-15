// 표준 성취 능력과 연결표를 DB(learn_std_abilities, learn_std_ability_links)에 올린다. 065 마이그레이션 적용 뒤에 쓴다.
//   node scripts/abilities-seed.mjs          올릴 내용만 보여 준다
//   node scripts/abilities-seed.mjs --apply  실제로 올린다
// 추가와 문장 갱신만 한다. DB에만 있고 파일에 없는 행은 지우지 않고 알려 준다.
import { readFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';

async function main() {
  const json = async path => JSON.parse(await readFile(path, 'utf8'));
  const { abilities } = await json('content/curricula/abilities.json');
  const links = await json('content/curricula/ability-links.json');
  const order = new Map();
  const abilityRows = abilities.map(ability => {
    const n = (order.get(ability.topic) ?? 0) + 1; order.set(ability.topic, n);
    return { id: ability.id, topic_key: ability.topic, order: n, text_md: ability.text };
  });
  const known = new Set(abilityRows.map(row => row.id));
  const linkRows = [
    ...Object.values(links.legacy).flatMap(map => Object.entries(map).flatMap(([ref_id, ids]) => ids.map(ability_id => ({ kind: 'legacy_ability', ref_id, ability_id })))),
    ...Object.entries(links.concepts).flatMap(([ref_id, ids]) => ids.map(ability_id => ({ kind: 'concept', ref_id, ability_id }))),
    ...Object.entries(links.lessons).flatMap(([ref_id, ids]) => ids.map(ability_id => ({ kind: 'lesson', ref_id, ability_id }))),
  ];
  const unknown = linkRows.filter(row => !known.has(row.ability_id));
  if (unknown.length) throw new Error(`없는 능력 id를 가리키는 연결 ${unknown.length}개: ${unknown[0].kind} ${unknown[0].ref_id} → ${unknown[0].ability_id}`);
  console.log(`능력 ${abilityRows.length}개, 연결 ${linkRows.length}개`);
  if (!process.argv.includes('--apply')) { console.log('확인만 했습니다. 올리려면 --apply 를 붙입니다.'); return; }

  config({ path: '.env.local', quiet: true });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) throw new Error('Supabase 서버 환경변수가 필요합니다.');
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  for (let i = 0; i < abilityRows.length; i += 500) {
    const { error } = await client.from('learn_std_abilities').upsert(abilityRows.slice(i, i + 500), { onConflict: 'id' });
    if (error) throw new Error(error.message);
  }
  for (let i = 0; i < linkRows.length; i += 500) {
    const { error } = await client.from('learn_std_ability_links').upsert(linkRows.slice(i, i + 500), { onConflict: 'kind,ref_id,ability_id', ignoreDuplicates: true });
    if (error) throw new Error(error.message);
  }
  const { data, error } = await client.from('learn_std_ability_links').select('kind,ref_id,ability_id');
  if (error) throw new Error(error.message);
  const wanted = new Set(linkRows.map(row => `${row.kind} ${row.ref_id} ${row.ability_id}`));
  const stale = data.filter(row => !wanted.has(`${row.kind} ${row.ref_id} ${row.ability_id}`));
  console.log(`올렸습니다.${stale.length ? ` 파일에 없는 연결 ${stale.length}개가 DB에 남아 있습니다(지우지 않음).` : ''}`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
