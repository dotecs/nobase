import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { NextRequest } from 'next/server';

const { getUser } = vi.hoisted(() => ({ getUser: vi.fn() }));
// 시험은 일반 React로 돈다. 요청마다 한 번만 부르게 하는 cache 는 서버 컴포넌트에만 있다.
vi.mock('react', async original => ({ ...await original<typeof import('react')>(), cache: <T,>(work: T) => work }));
vi.mock('@supabase/ssr', () => ({
  createServerClient: (_url: string, _key: string, options: { cookies: { set(name: string, value: string, options: object): void } }) => ({
    auth: { getUser: () => getUser(options.cookies) },
  }),
}));
import { middleware } from '@/middleware';
import { community, limits, reportReasons, tags } from '@/content/transferdesk/community';
import { CommunityList, CommunityPost, MyActivity, ReportQueue, RulesPage } from '@/components/transferdesk/Community';
import { Header, SideMenu } from '@/components/transferdesk/Shared';
import { GENERIC_ERROR, errorMessage, fullDate, safeNext, shortDate, type Comment, type Me, type Post } from './community';
import { isMemberPath, routeRequest } from './routing';
import { publishedPages } from './seo';

const sql = readFileSync('supabase/migrations/072_transferdesk_community.sql', 'utf8');
const request = (path: string, init: { method?: string; cookie?: string } = {}) => new NextRequest(`https://transferdesk.net${path}`, {
  method: init.method, headers: { host: 'transferdesk.net', ...(init.cookie && { cookie: init.cookie }) },
});
const me: Me = { nickname: '새벽공부', is_operator: false, nickname_free_at: null, restricted_until: null, restricted_reason: null, rules_version: community.rulesVersion };
const post: Post = { id: 7, tag: 'military', title: '복무 중 <b>공부</b>', body: '평일에는 https://example.com 한 시간', status: 'visible', status_reason: null, nickname: '새벽공부', is_operator: false, created_at: '2026-12-16T03:00:00Z', edited_at: null, mine: false };
const comment: Comment = { id: 3, body: '저도요', status: 'visible', status_reason: null, nickname: null, is_operator: false, created_at: '2026-12-16T04:00:00Z', mine: false };
const view = (props: Partial<Parameters<typeof CommunityPost>[0]> = {}) => renderToStaticMarkup(
  <CommunityPost post={post} comments={[comment]} me={null} signedIn={false} reported={false} tools={null} commentTools={() => null} commentForm={<i>폼</i>} {...props}/>);

beforeEach(() => { getUser.mockReset().mockResolvedValue({}); vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.supabase.co'); vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'key'); });
afterEach(() => vi.unstubAllEnvs());

describe('community routes', () => {
  it('keeps every community URL a real 404 in production until it opens', async () => {
    vi.stubEnv('VERCEL_ENV', 'production');
    for (const path of ['/community', '/community/1', '/login', '/me', '/auth/callback']) {
      const response = await middleware(request(path));
      if (community.status === 'draft') expect(response.status, path).toBe(404);
      else expect(response.headers.get('x-middleware-rewrite'), path).toContain(`/td${path}`);
    }
    expect(renderToStaticMarkup(<><Header/><SideMenu/></>).includes('/community')).toBe(community.status === 'published');
    expect(publishedPages().some(page => page.path.startsWith('/community'))).toBe(community.status === 'published');
  });
  it('accepts forms on community pages only', async () => {
    expect((await middleware(request('/community/write', { method: 'POST' }))).headers.get('x-middleware-rewrite')).toContain('/td/community/write');
    expect((await middleware(request('/univ', { method: 'POST' }))).status).toBe(405);
  });
  it('matches only the planned addresses', () => {
    for (const path of ['/community', '/community/12', '/community/12/edit', '/community/write', '/community/rules', '/community/admin', '/login', '/me', '/auth/callback']) expect(isMemberPath(path), path).toBe(true);
    for (const path of ['/community/0', '/community/012', '/community/x', '/community/1/x', '/community/1234567890123456', '/me/x', '/auth', '/dashboard']) expect(isMemberPath(path), path).toBe(false);
    expect(routeRequest('nobase911.com', '/login')).toEqual({ kind: 'session' });
    expect(routeRequest('nobase911.com', '/community')).toEqual({ kind: 'session' });
  });
  it('asks the auth server only when a session cookie exists, and passes the renewed cookie on', async () => {
    await middleware(request('/community'));
    expect(getUser).not.toHaveBeenCalled();
    getUser.mockImplementation(async cookies => { cookies.set('sb-example-auth-token', 'new', { path: '/' }); return {}; });
    const response = await middleware(request('/community', { cookie: 'sb-example-auth-token=old' }));
    expect(getUser).toHaveBeenCalledOnce();
    expect(response.headers.get('set-cookie')).toContain('sb-example-auth-token=new');
    expect(response.headers.get('cache-control')).toContain('no-store');
  });
  it('returns after sign-in only to a community page', () => {
    expect(safeNext('/community/write')).toBe('/community/write');
    expect(safeNext('/me')).toBe('/me');
    for (const bad of ['https://evil.test', '//evil.test', '/login', '/auth/callback', '/dashboard', '/community/../me', '', undefined, ['/me']]) expect(safeNext(bad)).toBe('/community');
  });
});

describe('community pages', () => {
  it('escapes user text and never turns an address into a link', () => {
    const html = view();
    expect(html).toContain('복무 중 &lt;b&gt;공부&lt;/b&gt;');
    expect(html).not.toContain('href="https://example.com');
    expect(html).toContain('환승안내소가 확인한 내용이 아닙니다');
    expect(html).toContain('떠난 이용자');
  });
  it('asks for sign-in, then a nickname, then shows the form', () => {
    expect(view()).toContain('/login?next=%2Fcommunity%2F7');
    expect(view({ signedIn: true })).toContain('/me?next=%2Fcommunity%2F7');
    expect(view({ signedIn: true, me })).toContain('<i>폼</i>');
    expect(view({ signedIn: true, me: { ...me, restricted_until: 'infinity' } })).not.toContain('<i>폼</i>');
  });
  it('explains hidden and blocked items instead of showing them', () => {
    expect(view({ post: { ...post, title: null, body: null, status: 'hidden', status_reason: '광고' } })).toContain('운영자가 숨긴 글입니다. 까닭: 광고');
    expect(view({ comments: [{ ...comment, body: null, status: 'blocked' }] })).toContain('임시로 보이지 않게 한 댓글입니다');
  });
  it('does not invent counts, and tells an empty board from a failed one', () => {
    const row = { id: 1, tag: 'work', title: '제목', nickname: '가나', is_operator: true, created_at: '2026-12-16T03:00:00Z', comments: 0, total: 45 };
    const list = (posts: Parameters<typeof CommunityList>[0]['posts']) => renderToStaticMarkup(<CommunityList posts={posts} page={1} me={null} signedIn={false}/>);
    expect(list([row])).not.toContain('[0]');
    expect(list([{ ...row, comments: 2 }])).toContain('[2]');
    expect(list([row])).toContain('1 / 3');
    expect(list([])).toContain('아직 글이 없습니다');
    expect(list(null)).toContain('불러오지 못했습니다');
  });
  it('shows authors why their item was hidden and operators what was reported', () => {
    const html = renderToStaticMarkup(<MyActivity me={{ ...me, restricted_until: 'infinity', restricted_reason: '광고 반복' }} rename={null} leave={null} signOut={null}
      items={[{ kind: 'post', id: 7, post_id: 7, text: '제목', status: 'blocked', status_reason: '삭제 요청', blocked_until: '2027-01-10T00:00:00Z', created_at: post.created_at }]}/>);
    expect(html).toContain('끝나는 날: 계속');
    expect(html).toContain('임시조치 · 삭제 요청 · 2027.01.10 09:00까지');
    expect(renderToStaticMarkup(<ReportQueue operate={() => null} items={[{ kind: 'comment', id: 3, post_id: 7, title: null, body: '내용', status: 'hidden', status_reason: null, blocked_until: null, nickname: '가나', restricted_until: null, created_at: post.created_at, reports: [{ reason: 'privacy', detail: '전화번호', at: post.created_at }] }]}/>)).toContain('개인정보</b> · 전화번호');
  });
  it('states the takedown steps and avoids banned words', () => {
    const html = renderToStaticMarkup(<RulesPage/>);
    for (const text of ['지체 없이', '30일 안에서', '로그인하지 않아도']) expect(html).toContain(text);
    expect(html).not.toMatch(/AI|베타|시범|체험|최초|유일|혁신/);
  });
  it('writes times in Korea time', () => {
    expect(shortDate('2026-12-15T15:30:00Z', new Date('2026-12-16T03:00:00Z'))).toBe('00:30');
    expect(shortDate('2026-12-14T15:30:00Z', new Date('2026-12-16T03:00:00Z'))).toBe('12.15');
    expect(shortDate('2025-12-14T15:30:00Z', new Date('2026-12-16T03:00:00Z'))).toBe('2025.12.15');
    expect(fullDate('2026-12-15T15:30:00Z')).toBe('2026.12.16 00:30');
  });
});

describe('community migration text', () => {
  it('has a message for every error the database raises', () => {
    const codes = [...sql.matchAll(/raise exception '([a-z_]+)'/g)].map(match => match[1]).filter(code => code !== 'action_unknown');
    expect(codes.length).toBeGreaterThan(20);
    for (const code of codes) expect(errorMessage(code), code).not.toBe(GENERIC_ERROR);
  });
  it('agrees with the screen on tags, reasons and lengths', () => {
    expect(sql.match(/tag in \(([^)]+)\)\),/)![1].replace(/[' ]/g, '').split(',')).toEqual(tags.map(tag => tag.id));
    expect(sql.match(/reason in \(([^)]+)\)\),/)![1].replace(/[' ]/g, '').split(',')).toEqual(reportReasons.map(([id]) => id));
    for (const text of [`char_length(title) <= ${limits.title}`, `char_length(body) <= ${limits.body}`, `char_length(body) <= ${limits.comment}`, `char_length(detail) <= ${limits.detail}`, `{2,${limits.nickname}}`]) expect(sql).toContain(text);
  });
  it('closes every table and pins the search path of every function', () => {
    const tables = [...sql.matchAll(/create table public\.(\w+)/g)].map(match => match[1]);
    expect(tables).toHaveLength(6);
    const revoke = sql.slice(sql.indexOf('revoke all on public.'), sql.indexOf('from anon, authenticated;'));
    for (const table of tables) { expect(sql).toContain(`alter table public.${table} enable row level security`); expect(revoke).toContain(`public.${table}`); }
    expect(sql.match(/^create function/gm)!.length).toBe(sql.match(/set search_path = ''/g)!.length);
    expect(sql).not.toMatch(/^create policy/m);
  });
});
