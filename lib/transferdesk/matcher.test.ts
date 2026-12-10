import { expect, it, vi } from 'vitest';
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
vi.mock('@/lib/supabase-middleware', () => ({ updateSession: vi.fn() }));
import { config } from '@/middleware';

it.each(['/image.png', '/favicon.ico', '/_next/static/chunk.js', '/_next/image'])('leaves nobase asset %s outside middleware', path => {
  expect(unstable_doesMiddlewareMatch({ config, url: `https://nobase911.com${path}`, headers: { host: 'nobase911.com' } })).toBe(false);
});
it.each(['/api/test.png', '/login', '/favicon.ico', '/_next/static/chunk.js'])('checks every transferdesk path including %s', path => {
  expect(unstable_doesMiddlewareMatch({ config, url: `https://transferdesk.net${path}`, headers: { host: 'transferdesk.net' } })).toBe(true);
});
it('keeps the nobase /td image redirect inside middleware', () => {
  expect(unstable_doesMiddlewareMatch({ config, url: 'https://nobase911.com/td/test.png', headers: { host: 'nobase911.com' } })).toBe(true);
});
