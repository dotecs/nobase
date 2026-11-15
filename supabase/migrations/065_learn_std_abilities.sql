-- Purpose: 팩과 무관한 표준 성취 능력 목록과, 옛 능력·개념·강의를 표준 능력에 잇는 연결표.
--   원본은 content/curricula/abilities.json 과 ability-links.json 이고, scripts/abilities-seed.mjs 가 이 표에 올린다.
--   기존 표(learn_abilities, learn_concepts, learn_lessons)와 그 열은 건드리지 않는다.
-- Application: applied 2026-11-15, Supabase MCP apply_migration (대표 지시로 Claude가 적용). 같은 날 abilities-seed 로 능력 933개·연결 218개를 올림.
create table public.learn_std_abilities (
 id text primary key, topic_key text not null, "order" int not null check("order">0), text_md text not null,
 created_at timestamptz not null default now(), unique(topic_key,"order")
);
-- kind: legacy_ability = learn_abilities.id, concept = learn_concepts.id, lesson = learn_lessons.id (버전 무관)
create table public.learn_std_ability_links (
 kind text not null check(kind in ('legacy_ability','concept','lesson')),
 ref_id text not null, ability_id text not null references public.learn_std_abilities(id),
 created_at timestamptz not null default now(), primary key(kind,ref_id,ability_id)
);
create index learn_std_ability_links_ability on public.learn_std_ability_links(ability_id);
alter table public.learn_std_abilities enable row level security;
alter table public.learn_std_ability_links enable row level security;
create policy learn_std_abilities_read on public.learn_std_abilities for select to authenticated using(true);
create policy learn_std_ability_links_read on public.learn_std_ability_links for select to authenticated using(true);
grant select on public.learn_std_abilities,public.learn_std_ability_links to authenticated;
grant all on public.learn_std_abilities,public.learn_std_ability_links to service_role;
-- ROLLBACK: 두 표는 다른 표가 참조하지 않는다. 쓰지 않게 되면 비워 두고 남긴다.
