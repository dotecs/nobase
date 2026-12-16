import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest, NextResponse } from 'next/server';
import { routeRequest } from './routing';

const { updateSession } = vi.hoisted(() => ({ updateSession: vi.fn() }));
vi.mock('@/lib/supabase-middleware', () => ({ updateSession }));
import { middleware } from '@/middleware';
import { GET as sitemap } from '@/app/(transferdesk)/td/sitemap.xml/route';
import { GET as robots } from '@/app/(transferdesk)/td/robots.txt/route';
import { GET as missing } from '@/app/(transferdesk)/td/[...path]/route';

function request(host: string, path: string, init?: ConstructorParameters<typeof NextRequest>[1]) {
  const headers = new Headers(init?.headers);
  headers.set('host', host);
  return new NextRequest(`http://localhost:3000${path}`, {
    ...init, headers,
  });
}

beforeEach(() => { updateSession.mockReset(); updateSession.mockResolvedValue(NextResponse.next()); });

describe('transferdesk host boundary', () => {
  it.each(['/', '/guide/what-is-transfer-math', '/glossary', '/notices', '/about', '/univ', '/univ/yonsei', '/exam-subjects', '/sitemap.xml', '/robots.txt'])(
    '%s rewrites without session calls', async path => {
      const response = await middleware(request('transferdesk.net', `${path}?utm_source=test`));
      const target = new URL(response.headers.get('x-middleware-rewrite')!);
      expect(target.pathname).toBe(`/td${path === '/' ? '' : path}`);
      expect(target.search).toBe('?utm_source=test');
      expect(response.headers.get('x-robots-tag')).toBe('noindex');
      expect(updateSession).not.toHaveBeenCalled();
    },
  );
  // 게시판 주소(/community, /login, /me, /auth/callback)는 community.test.tsx 에서 본다.
  it.each(['/courses', '/dashboard', '/api/test', '/api/test.png',
    '/payments/success', '/complete-profile', '/learn', '/td', '/td/guide/test', '/logo_sim_b.png',
    '/favicon.ico', '/_next/image', '/guide/a/b', '/guide/INVALID', '/glossary.json', '/univ/a/b', '/univ/Yonsei', '/major/math'])(
    '%s is a real 404 rather than a nobase page', async path => {
      const response = await middleware(request('transferdesk.net', path));
      expect(response.status).toBe(404);
      expect(await response.text()).toContain('환승안내소');
      expect(response.headers.has('x-middleware-rewrite')).toBe(false);
      expect(response.headers.has('set-cookie')).toBe(false);
      expect(updateSession).not.toHaveBeenCalled();
    },
  );
  it('allows only framework and dedicated public assets', () => {
    expect(routeRequest('transferdesk.net', '/_next/static/chunks/main.js')).toEqual({ kind: 'next' });
    expect(routeRequest('transferdesk.net', '/transferdesk/icon.svg')).toEqual({ kind: 'next' });
    expect(routeRequest('transferdesk.net', '/courses/cover.webp')).toEqual({ kind: 'not-found' });
  });
  it('does not execute POST server actions on public content', async () => {
    const response = await middleware(request('transferdesk.net', '/', { method: 'POST' }));
    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('GET, HEAD');
    expect(updateSession).not.toHaveBeenCalled();
  });
  it('supports HEAD and case-insensitive Host with a port', async () => {
    const response = await middleware(request('TRANSFERDESK.NET:3000', '/', { method: 'HEAD' }));
    expect(response.headers.get('x-middleware-rewrite')).toContain('/td');
    expect(updateSession).not.toHaveBeenCalled();
  });
  it('does not trust a spoofed forwarded host', async () => {
    await middleware(request('nobase911.com', '/login', { headers: { 'x-forwarded-host': 'transferdesk.net' } }));
    expect(updateSession).toHaveBeenCalledOnce();
  });
});

describe('canonical redirects and previews', () => {
  it.each(['nobase911.com', 'www.nobase911.com'])(
    '%s redirects internal URLs permanently and retains the query', async host => {
      const response = await middleware(request(host, '/td/guide/a?utm_source=mail'));
      expect(response.status).toBe(308);
      expect(response.headers.get('location')).toBe('https://transferdesk.net/guide/a?utm_source=mail');
      expect(updateSession).not.toHaveBeenCalled();
    },
  );
  it('redirects the internal root to the public root', async () => {
    const response = await middleware(request('nobase911.com', '/td'));
    expect(response.headers.get('location')).toBe('https://transferdesk.net/');
  });
  it('keeps redirect destinations on the fixed origin for double slashes', async () => {
    const response = await middleware(request('nobase911.com', '/td//example.com'));
    expect(new URL(response.headers.get('location')!).origin).toBe('https://transferdesk.net');
  });
  it('canonicalizes www including paths not allowed on the canonical host', async () => {
    const response = await middleware(request('www.transferdesk.net', '/login?returnTo=/me'));
    expect(response.status).toBe(308);
    expect(response.headers.get('location')).toBe('https://transferdesk.net/login?returnTo=/me');
  });
  it.each(['localhost:3000', '127.0.0.1:3000', '[::1]:3000', 'nobase-preview.vercel.app'])(
    '%s serves /td without auth or redirect and with noindex', async host => {
      const response = await middleware(request(host, '/td/notices'));
      expect(response.headers.get('x-middleware-next')).toBe('1');
      expect(response.headers.get('location')).toBeNull();
      expect(response.headers.get('x-robots-tag')).toBe('noindex');
      expect(updateSession).not.toHaveBeenCalled();
    },
  );
  it.each(['transferdesk.net.evil.test', 'evil-vercel.app', 'vercel.app.evil.test'])(
    'does not expose /td on unknown host %s', async host => {
      expect((await middleware(request(host, '/td'))).status).toBe(404);
    },
  );
  it('does not treat /td-other as an internal route', async () => {
    await middleware(request('nobase911.com', '/td-other'));
    expect(updateSession).toHaveBeenCalledOnce();
  });
});

describe('nobase regressions and discovery isolation', () => {
  it.each(['/', '/courses', '/login', '/payments/success', '/learn', '/api/test', '/sitemap.xml', '/robots.txt'])(
    'delegates %s to the original middleware with the original request and response', async path => {
      const originalRequest = request('nobase911.com', path);
      const originalResponse = NextResponse.redirect(new URL('https://nobase911.com/login'));
      updateSession.mockResolvedValue(originalResponse);
      expect(await middleware(originalRequest)).toBe(originalResponse);
      expect(updateSession).toHaveBeenCalledWith(originalRequest);
    },
  );
  it.each(['/_next/static/chunks/app.js', '/_next/image', '/favicon.ico', '/image.png', '/api/test.png'])(
    'preserves the existing skip behavior for %s on nobase', async path => {
      expect((await middleware(request('nobase911.com', path))).headers.get('x-middleware-next')).toBe('1');
      expect(updateSession).not.toHaveBeenCalled();
    },
  );
  it('lists published pages only and keeps local robots closed with no nobase links', async () => {
    const xml = await sitemap().text();
    expect(xml).toContain('<urlset');
    expect(xml).toContain('<loc>https://transferdesk.net</loc>');
    expect(xml).not.toContain('/guide/');
    expect(xml).not.toContain('/glossary');
    expect(xml).not.toContain('nobase911.com');
    expect(await robots(request('localhost:3000', '/td/robots.txt')).text()).toBe('User-agent: *\nDisallow: /\n');
  });
  it('returns 404 for unimplemented information pages without streaming a 200 shell', async () => {
    expect(missing().status).toBe(404);
    // B adds the required operator disclosure in the footer, not nobase's shell.
    expect(await missing().text()).toContain('<title>페이지를 찾을 수 없습니다 | 환승안내소</title>');
  });
});
