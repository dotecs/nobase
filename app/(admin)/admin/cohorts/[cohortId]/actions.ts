'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { cohortEndFilter, buildCohortEndEvents } from '@/lib/enrollment-status';
import { buildClosureEvent, closeConfirmationValid, isCohortClosed } from '@/lib/cohort-closure';

export async function endCohortEnrollments(input: { cohortId: string; reason: string }): Promise<{ ok: boolean; message: string }> {
  const parsed = z.object({ cohortId: z.uuid(), reason: z.string().trim().min(2).max(200) }).strict().safeParse(input);
  if (!parsed.success) return { ok: false, message: '기수 정보를 확인하고 사유를 2~200자로 입력해 주세요.' };
  let changed = 0;
  try {
    const client = await createServerSupabaseClient();
    const { data: { user: actor }, error: authError } = await client.auth.getUser();
    if (authError || !actor) return { ok: false, message: '로그인이 필요합니다.' };
    const profile = await client.from('profiles').select('role').eq('user_id', actor.id).single();
    if (profile.error || (profile.data as { role: string } | null)?.role !== 'admin') return { ok: false, message: '관리자만 일괄 종료할 수 있습니다.' };
    const cohort = await client.from('cohorts').select('id').eq('id', parsed.data.cohortId).maybeSingle();
    if (cohort.error || !cohort.data) return { ok: false, message: '기수를 찾을 수 없습니다.' };
    const filter = cohortEndFilter(parsed.data.cohortId);
    const result = await client.from('enrollments').update({ status: 'ended' } as never).eq('cohort_id', filter.cohort_id).eq('status', filter.status).select('id,user_id');
    if (result.error) return { ok: false, message: '수강 일괄 종료에 실패했습니다.' };
    const rows = (result.data ?? []) as { id: string; user_id: string }[];
    changed = rows.length;
    revalidatePath(`/admin/cohorts/${parsed.data.cohortId}`);
    revalidatePath('/admin/users');
    revalidatePath('/admin/users/[userId]', 'page');
    revalidatePath('/admin/enrollments');
    revalidatePath('/admin');
    revalidatePath('/dashboard');
    if (!changed) return { ok: true, message: '0명 종료, 이력 0건 — 수강 중인 대상이 없습니다.' };
    const events = await client.from('enrollment_status_events').insert(buildCohortEndEvents(rows, parsed.data.reason, actor.id) as never);
    if (events.error) return { ok: false, message: `${changed}명 종료, 이력 0건 — 이력 기록 실패. 종료 상태는 유지됩니다.` };
    return { ok: true, message: `${changed}명 종료, 이력 ${changed}건` };
  } catch {
    return { ok: false, message: changed ? `${changed}명 종료 — 이력 기록 실패 또는 응답 확인 실패. 종료 상태와 이력을 확인해 주세요.` : '일괄 종료 요청을 처리하지 못했습니다. 상태를 확인해 주세요.' };
  }
}

const closureRevalidate = (cohortId: string) => {
  revalidatePath(`/admin/cohorts/${cohortId}`);
  revalidatePath('/admin/cohorts');
  revalidatePath('/dashboard');
  revalidatePath('/learn');
};

async function requireAdminActor() {
  const client = await createServerSupabaseClient();
  const { data: { user: actor }, error: authError } = await client.auth.getUser();
  if (authError || !actor) return { client, actor: null, message: '로그인이 필요합니다.' };
  const profile = await client.from('profiles').select('role').eq('user_id', actor.id).single();
  if (profile.error || (profile.data as { role: string } | null)?.role !== 'admin') return { client, actor: null, message: '관리자만 기수를 종료하거나 재개할 수 있습니다.' };
  return { client, actor, message: '' };
}

/**
 * 기수 종료: cohorts.closed_at을 채운다. 수강 상태와 학습 기록은 그대로 두고, 접근 판정(서버·RLS)이 이 기수의 등록을 근거에서 뺀다.
 * 확인 절차로 기수명을 그대로 받는다(화면 검증과 같은 규칙을 서버에서 다시 본다).
 */
export async function closeCohort(input: { cohortId: string; reason: string; confirmation: string }): Promise<{ ok: boolean; message: string }> {
  const parsed = z.object({ cohortId: z.uuid(), reason: z.string().trim().min(2).max(200), confirmation: z.string() }).strict().safeParse(input);
  if (!parsed.success) return { ok: false, message: '기수 정보를 확인하고 사유를 2~200자로 입력해 주세요.' };
  try {
    const { client, actor, message } = await requireAdminActor();
    if (!actor) return { ok: false, message };
    const cohort = await client.from('cohorts').select('id,title,closed_at').eq('id', parsed.data.cohortId).maybeSingle();
    const row = cohort.data as { id: string; title: string; closed_at: string | null } | null;
    if (cohort.error || !row) return { ok: false, message: '기수를 찾을 수 없습니다.' };
    if (!closeConfirmationValid(row.title, parsed.data.confirmation, parsed.data.reason)) return { ok: false, message: '확인용 기수명이 일치하지 않습니다.' };
    if (isCohortClosed(row)) return { ok: false, message: '이미 종료된 기수입니다.' };
    // closed_at이 비어 있을 때만 바꾼다(동시에 두 번 눌러도 한 번만 종료된다)
    const updated = await client.from('cohorts').update({ closed_at: new Date().toISOString(), closed_by: actor.id, closed_reason: parsed.data.reason } as never)
      .eq('id', row.id).is('closed_at', null).select('id');
    if (updated.error) return { ok: false, message: '기수 종료에 실패했습니다.' };
    if (!updated.data?.length) return { ok: false, message: '이미 종료된 기수입니다.' };
    closureRevalidate(row.id);
    const event = await client.from('cohort_closure_events').insert(buildClosureEvent(row.id, 'close', parsed.data.reason, actor.id) as never);
    if (event.error) return { ok: true, message: '기수를 종료했습니다. 이력 기록은 실패했습니다(종료 상태는 유지됩니다).' };
    return { ok: true, message: '기수를 종료했습니다. 이 기수의 학생은 강의 자료와 학습 서비스에 접근할 수 없습니다.' };
  } catch {
    return { ok: false, message: '기수 종료 요청을 처리하지 못했습니다. 상태를 확인해 주세요.' };
  }
}

/** 기수 재개: closed_at을 비운다. 수강 상태를 건드린 적이 없으므로 종료 전 접근이 그대로 돌아온다. */
export async function reopenCohort(input: { cohortId: string; reason?: string }): Promise<{ ok: boolean; message: string }> {
  const parsed = z.object({ cohortId: z.uuid(), reason: z.string().trim().max(200).optional() }).strict().safeParse(input);
  if (!parsed.success) return { ok: false, message: '기수 정보를 확인해 주세요.' };
  try {
    const { client, actor, message } = await requireAdminActor();
    if (!actor) return { ok: false, message };
    const updated = await client.from('cohorts').update({ closed_at: null, closed_by: null, closed_reason: null } as never)
      .eq('id', parsed.data.cohortId).not('closed_at', 'is', null).select('id');
    if (updated.error) return { ok: false, message: '기수 재개에 실패했습니다.' };
    if (!updated.data?.length) return { ok: false, message: '종료된 기수가 아닙니다.' };
    closureRevalidate(parsed.data.cohortId);
    const event = await client.from('cohort_closure_events').insert(buildClosureEvent(parsed.data.cohortId, 'reopen', parsed.data.reason ?? null, actor.id) as never);
    if (event.error) return { ok: true, message: '기수를 재개했습니다. 이력 기록은 실패했습니다(재개 상태는 유지됩니다).' };
    return { ok: true, message: '기수를 재개했습니다. 수강 중인 학생의 접근이 다시 열렸습니다.' };
  } catch {
    return { ok: false, message: '기수 재개 요청을 처리하지 못했습니다. 상태를 확인해 주세요.' };
  }
}
