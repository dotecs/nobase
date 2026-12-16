import { createClient } from '@supabase/supabase-js';
import { cache } from 'react';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { community } from '@/content/transferdesk/community';
import type { ListItem } from './community-date';
import { isMemberPath } from './routing';

export { fullDate, shortDate, type ListItem } from './community-date';

export type ItemStatus = 'visible' | 'hidden' | 'blocked' | 'deleted';
export type Post = { id: number; tag: string; title: string | null; body: string | null; status: ItemStatus; status_reason: string | null; nickname: string | null; is_operator: boolean; created_at: string; edited_at: string | null; mine: boolean };
export type Comment = { id: number; body: string | null; status: ItemStatus; status_reason: string | null; nickname: string | null; is_operator: boolean; created_at: string; mine: boolean };
export type Me = { nickname: string; is_operator: boolean; nickname_free_at: string | null; restricted_until: string | null; restricted_reason: string | null; rules_version: string };
export type MyItem = { kind: 'post' | 'comment'; id: number; post_id: number; text: string; status: ItemStatus; status_reason: string | null; blocked_until: string | null; created_at: string };
export type QueueItem = { kind: 'post' | 'comment'; id: number; post_id: number; title: string | null; body: string; status: ItemStatus; status_reason: string | null; blocked_until: string | null; nickname: string | null; restricted_until: string | null; created_at: string; reports: { reason: string; detail: string | null; at: string }[] };

/** DB 함수가 던지는 이름과 화면에 보일 말. 여기에 없는 오류는 까닭을 드러내지 않는다. */
const messages: Record<string, string> = {
  login_required: '로그인이 풀렸습니다. 쓰던 내용을 복사해 두고 다시 로그인해 주세요.',
  join_required: '별명을 먼저 정해 주세요.',
  restricted: '지금은 글쓰기가 제한된 계정입니다. 까닭과 끝나는 날은 내 활동에서 볼 수 있습니다.',
  agree_required: '두 가지에 모두 동의해야 시작할 수 있습니다.',
  already_joined: '이미 별명을 정한 계정입니다.',
  nickname_shape: '별명은 한글, 영문, 숫자로 2자에서 12자까지 쓸 수 있습니다.',
  nickname_reserved: '운영자로 보일 수 있는 별명은 쓸 수 없습니다.',
  nickname_taken: '이미 쓰고 있는 별명입니다.',
  nickname_wait: '별명은 30일에 한 번 바꿀 수 있습니다.',
  tag_required: '말머리를 골라 주세요.',
  title_length: '제목은 2자에서 60자까지 쓸 수 있습니다.',
  body_length: '본문은 5자에서 5,000자까지 쓸 수 있습니다.',
  comment_length: '댓글은 1,000자까지 쓸 수 있습니다.',
  post_wait: '글은 10분에 하나씩 올릴 수 있습니다. 잠시 뒤에 다시 올려 주세요.',
  post_daily: '글은 하루에 다섯 개까지 올릴 수 있습니다.',
  comment_wait: '댓글은 20초에 하나씩 올릴 수 있습니다.',
  reason_required: '까닭을 골라 주세요.',
  detail_length: '설명은 500자까지 쓸 수 있습니다.',
  own_item: '내가 쓴 것은 신고할 수 없습니다.',
  already_reported: '이미 신고했습니다.',
  report_daily: '신고는 하루에 열 번까지 할 수 있습니다.',
  not_sure: '그만두려면 확인 칸에 표시해 주세요.',
  not_found: '지워졌거나 숨겨진 글입니다.',
  operator_only: '운영자만 할 수 있습니다.',
};
export const GENERIC_ERROR = '처리하지 못했습니다. 잠시 뒤에 다시 해 주세요.';
export const errorMessage = (code: string) => messages[code] ?? GENERIC_ERROR;
export class CommunityError extends Error {
  constructor(readonly code: string) { super(errorMessage(code)); }
}

type Rpc = { rpc(name: string, args?: Record<string, unknown>): PromiseLike<{ data: unknown; error: { message: string; code?: string } | null }> };
async function run<T>(client: unknown, name: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await (client as Rpc).rpc(name, args);
  if (error) {
    if (!messages[error.message]) console.error('[community]', name, error.code);
    throw new CommunityError(error.message);
  }
  return data as T;
}
/** 로그인한 사람의 권한으로 부른다. 서비스 키는 쓰지 않는다. */
export async function call<T = void>(name: string, args?: Record<string, unknown>): Promise<T> {
  return run<T>(await createServerSupabaseClient(), name, args);
}

export const currentMe = cache(async (): Promise<{ signedIn: boolean; me: Me | null }> => {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { signedIn: false, me: null };
  return { signedIn: true, me: (await run<Me[]>(supabase, 'community_me'))[0] ?? null };
});
export const listPosts = (tag?: string, page = 1) => call<ListItem[]>('community_list', { p_tag: tag ?? null, p_page: page, p_size: community.pageSize });
export const readPost = cache(async (id: number) => (await call<Post[]>('community_post', { p_id: id }))[0] ?? null);
export const readComments = (id: number) => call<Comment[]>('community_comments_of', { p_post_id: id });

/** 첫 화면의 최근 글. 쿠키를 읽지 않아 첫 화면은 그대로 미리 만들어 둘 수 있다. 실패하면 상자를 내지 않는다. */
export async function recentPosts(): Promise<ListItem[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return [];
  try {
    const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: {
      fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(3000), next: { revalidate: 60 } } as RequestInit),
    } });
    return await run<ListItem[]>(client, 'community_list', { p_tag: null, p_page: 1, p_size: 5 });
  } catch { return []; }
}

/** 로그인 뒤 돌아갈 자리. 환승안내소 게시판 주소만 받는다. */
export function safeNext(raw: unknown): string {
  const path = typeof raw === 'string' ? raw : '';
  return isMemberPath(path) && !['/login', '/auth/callback'].includes(path) ? path : '/community';
}
