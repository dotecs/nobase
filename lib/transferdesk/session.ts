import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { INTERNAL_PREFIX } from './routing';

const INDEXED = /^\/community(?:\/rules|\/\d+)?$/;

/** Refresh the session cookie for community pages only. Unlike nobase's updateSession it never redirects. */
export async function memberResponse(request: NextRequest, pathname: string, rewrite: boolean): Promise<NextResponse> {
  const url = request.nextUrl.clone();
  url.pathname = INTERNAL_PREFIX + pathname;
  const build = () => rewrite
    ? NextResponse.rewrite(url, { request: { headers: request.headers } })
    : NextResponse.next({ request: { headers: request.headers } });
  let response = build();
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  // Visitors without a session cookie never wait for the auth server.
  if (supabaseUrl && key && request.cookies.getAll().some(cookie => /^sb-.+-auth-token(?:\.\d+)?$/.test(cookie.name))) {
    const changed: { name: string; value: string; options: CookieOptions }[] = [];
    const write = (name: string, value: string, options: CookieOptions) => { request.cookies.set(name, value); changed.push({ name, value, options }); };
    const supabase = createServerClient(supabaseUrl, key, { cookies: {
      get: name => request.cookies.get(name)?.value,
      set: write,
      remove: (name, options) => write(name, '', { ...options, maxAge: 0 }),
    } });
    try { await supabase.auth.getUser(); } catch { /* 인증 서버가 늦어도 읽기는 막지 않는다 */ }
    if (changed.length) {
      response = build();
      for (const { name, value, options } of changed) response.cookies.set({ name, value, ...options });
    }
  }
  response.headers.set('Cache-Control', 'private, no-store');
  if (process.env.VERCEL_ENV !== 'production' || !rewrite || !INDEXED.test(pathname)) response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}
