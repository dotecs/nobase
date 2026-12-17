import { NextResponse, type NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { currentMe, safeNext } from '@/lib/transferdesk/community';
import { signInOrigin } from '@/lib/transferdesk/origin';
import { href } from '@/lib/transferdesk/settings';

/**
 * 환승안내소 전용 로그인 마무리. nobase의 /auth/callback 과 달리
 * 예전 수강 기록을 잇지 않고 이름이나 전화번호도 묻지 않는다.
 */
export async function GET(request: NextRequest) {
  const origin = await signInOrigin(), next = safeNext(request.cookies.get('td-next')?.value);
  const go = (path: string) => {
    const response = NextResponse.redirect(origin + href(path), 303);
    response.cookies.set('td-next', '', { path: '/', maxAge: 0 });
    return response;
  };
  const code = request.nextUrl.searchParams.get('code');
  if (!code) return go('/login?failed=1');
  try {
    const { error } = await (await createServerSupabaseClient()).auth.exchangeCodeForSession(code);
    if (error) return go('/login?failed=1');
    const { me } = await currentMe();
    return go(me ? next : `/me?next=${encodeURIComponent(next)}`);
  } catch { return go('/login?failed=1'); }
}
