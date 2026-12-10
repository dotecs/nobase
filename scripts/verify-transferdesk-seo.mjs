import assert from 'node:assert/strict';
import http from 'node:http';
const base = process.env.TD_TEST_BASE || 'http://localhost:3111';
async function get(path, host = 'transferdesk.net') {
  return new Promise((resolve, reject) => http.get(base + path, { headers: { host } }, r => {
    let body = '';
    r.on('data', c => body += c);
    r.on('end', () => resolve({ response: { status: r.statusCode, headers: new Headers(r.headers) }, body }));
  }).on('error', reject));
}
for (const path of ['/', '/notices', '/about']) {
  const { response, body } = await get(path);
  assert.equal(response.status, 200, path);
  assert.equal(response.headers.get('x-robots-tag'), null, path);
  assert(!/<meta name="robots" content="[^"]*noindex/.test(body), path);
  assert(body.includes(`rel="canonical" href="https://transferdesk.net${path === '/' ? '' : path}"`), path);
  assert(body.includes('property="og:site_name" content="환승안내소"'), path);
  assert(body.includes('https://transferdesk.net/transferdesk/share.png'), path);
  assert(!body.match(/<title>[^<]*노베이스구조대/), path);
  if (path === '/') {
    const json = body.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
    assert(json, 'Hub JSON-LD');
    assert.equal(JSON.parse(json)['@graph'][1]['@type'], 'WebSite');
    assert(!body.includes('href="/guide/'), 'draft links');
  }
  if (path === '/notices') assert(body.includes('idx=59560'));
  console.log(`PASS production ${path}: HTML, canonical, OG, indexing`);
}
for (const path of ['/glossary', '/guide/what-is-transfer-math', '/login', '/courses', '/dashboard', '/api/test', '/community', '/me']) {
  assert.equal((await get(path)).response.status, 404, path);
}
const sitemap = (await get('/sitemap.xml')).body;
assert.equal((sitemap.match(/<loc>/g) || []).length, 3);
assert(!/nobase911|\/td|\/guide\/|\/glossary/.test(sitemap));
assert((await get('/robots.txt')).body.includes('Allow: /'));
for (const host of ['localhost:3111', 'nobase.vercel.app']) {
  assert.equal((await get('/td', host)).response.headers.get('x-robots-tag'), 'noindex');
  assert((await get('/td/robots.txt', host)).body.includes('Disallow: /'));
}
const redirected = (await get('/td/notices?x=1', 'nobase911.com')).response;
assert.equal(redirected.status, 308);
assert.equal(redirected.headers.get('location'), 'https://transferdesk.net/notices?x=1');
const image = (await get('/transferdesk/share.png')).response;
assert.equal(image.status, 200);
assert(image.headers.get('content-type').includes('image/png'));
console.log('PASS drafts/reserved routes, sitemap, robots, preview noindex, nobase redirect, share PNG');
