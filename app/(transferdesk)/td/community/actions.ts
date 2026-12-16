'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { community } from '@/content/transferdesk/community';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { CommunityError, GENERIC_ERROR, call, safeNext } from '@/lib/transferdesk/community';
import { signInOrigin } from '@/lib/transferdesk/origin';
import { contentVisible, href } from '@/lib/transferdesk/settings';

/** 실패하면 쓰던 내용을 그대로 돌려준다. 스크립트가 꺼진 브라우저에서도 글이 사라지지 않는다. */
export type FormState = { error?: string; values?: Record<string, string> };
const NEXT_COOKIE = 'td-next';
const text = (form: FormData, name: string) => { const value = form.get(name); return typeof value === 'string' ? value.replace(/\r\n/g, '\n') : ''; };
const itemId = (form: FormData, name = 'id') => { const value = Number(text(form, name)); if (!Number.isSafeInteger(value) || value < 1) throw new CommunityError('not_found'); return value; };

async function attempt(form: FormData, work: () => Promise<string>): Promise<FormState> {
  if (!contentVisible(community.status)) return { error: GENERIC_ERROR };
  let target: string;
  try { target = await work(); } catch (error) {
    const values = Object.fromEntries([...form].filter((entry): entry is [string, string] => typeof entry[1] === 'string' && !entry[0].startsWith('$')));
    return { error: error instanceof CommunityError ? error.message : GENERIC_ERROR, values };
  }
  redirect(href(target));
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  if (!contentVisible(community.status)) return { error: GENERIC_ERROR };
  let url: string | null = null;
  try {
    (await cookies()).set(NEXT_COOKIE, safeNext(text(form, 'next')), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 600 });
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'kakao', options: { redirectTo: (await signInOrigin()) + href('/auth/callback'), skipBrowserRedirect: true } });
    if (!error) url = data.url;
  } catch { /* 아래에서 같은 말로 알린다 */ }
  if (!url) return { error: '카카오 로그인으로 넘어가지 못했습니다. 잠시 뒤에 다시 해 주세요.' };
  redirect(url);
}
export async function signOut(): Promise<void> {
  // 이 브라우저만 나간다. nobase에 로그인한 다른 기기는 그대로 둔다.
  await (await createServerSupabaseClient()).auth.signOut({ scope: 'local' });
  redirect(href('/community'));
}
export async function join(_: FormState, form: FormData): Promise<FormState> {
  return attempt(form, async () => {
    await call('community_join', { p_nickname: text(form, 'nickname'), p_rules_version: community.rulesVersion, p_agreed: form.get('age') === 'on' && form.get('rules') === 'on' });
    return safeNext(text(form, 'next'));
  });
}
export async function rename(_: FormState, form: FormData): Promise<FormState> {
  return attempt(form, async () => { await call('community_rename', { p_nickname: text(form, 'nickname') }); return '/me'; });
}
export async function leave(_: FormState, form: FormData): Promise<FormState> {
  return attempt(form, async () => {
    if (form.get('sure') !== 'on') throw new CommunityError('not_sure');
    await call('community_leave', { p_delete: text(form, 'posts') !== 'keep' });
    await (await createServerSupabaseClient()).auth.signOut({ scope: 'local' });
    return '/community';
  });
}
export async function writePost(_: FormState, form: FormData): Promise<FormState> {
  return attempt(form, async () => `/community/${await call<number>('community_write_post', { p_tag: text(form, 'tag'), p_title: text(form, 'title'), p_body: text(form, 'body') })}`);
}
export async function editPost(_: FormState, form: FormData): Promise<FormState> {
  return attempt(form, async () => {
    const id = itemId(form);
    await call('community_edit_post', { p_id: id, p_tag: text(form, 'tag'), p_title: text(form, 'title'), p_body: text(form, 'body') });
    return `/community/${id}`;
  });
}
export async function writeComment(_: FormState, form: FormData): Promise<FormState> {
  return attempt(form, async () => {
    const id = itemId(form);
    return `/community/${id}#comment-${await call<number>('community_write_comment', { p_post_id: id, p_body: text(form, 'body') })}`;
  });
}
export async function removeItem(_: FormState, form: FormData): Promise<FormState> {
  return attempt(form, async () => {
    const kind = text(form, 'kind') === 'comment' ? 'comment' : 'post';
    await call('community_delete', { p_kind: kind, p_id: itemId(form) });
    return kind === 'post' ? '/community' : `/community/${itemId(form, 'post')}`;
  });
}
export async function report(_: FormState, form: FormData): Promise<FormState> {
  return attempt(form, async () => {
    await call('community_report', { p_kind: text(form, 'kind'), p_id: itemId(form), p_reason: text(form, 'reason'), p_detail: text(form, 'detail') });
    return `/community/${itemId(form, 'post')}?reported=1`;
  });
}
export async function operate(_: FormState, form: FormData): Promise<FormState> {
  return attempt(form, async () => {
    const target = { p_kind: text(form, 'kind'), p_id: itemId(form) }, action = text(form, 'action');
    if (action === 'dismiss') await call('community_admin_dismiss', target);
    else {
      const [name, days] = action.split(':');
      await call('community_admin_act', { ...target, p_action: name, p_reason: text(form, 'reason'), p_days: days ? Number(days) : null });
    }
    return '/community/admin';
  });
}
