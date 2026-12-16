/** All domain and path decisions live here; public content never needs a session. */
export const TRANSFERDESK_ORIGIN = 'https://transferdesk.net';
export const INTERNAL_PREFIX = '/td';
export const SITE_HOSTS = {
  transferdesk: ['transferdesk.net'],
  aliases: ['www.transferdesk.net'],
  nobase: ['nobase911.com', 'www.nobase911.com'],
  local: ['localhost', '127.0.0.1', '[::1]'],
} as const;

export type RoutingDecision =
  | { kind: 'session' | 'next' | 'not-found' }
  | { kind: 'public' | 'member'; pathname: string; rewrite: boolean }
  | { kind: 'redirect'; pathname: string };

export function hostnameFromHost(host: string): string {
  try {
    const url = new URL(`http://${host}`);
    if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) return '';
    return url.hostname.toLowerCase();
  } catch { return ''; }
}

export function isPreviewHost(host: string): boolean {
  return SITE_HOSTS.local.some(value => value === host) ||
    /^[a-z0-9-]+\.vercel\.app$/.test(host);
}

export function isInformationPath(pathname: string): boolean {
  return ['/', '/glossary', '/notices', '/about', '/univ', '/exam-subjects', '/table', '/sitemap.xml', '/robots.txt'].includes(pathname) ||
    /^\/guide\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(pathname) ||
    /^\/univ\/[a-z]+(?:-[a-z]+)*$/.test(pathname) || /^\/table\/20\d{2}$/.test(pathname);
}

/** Community and sign-in pages: the only transferdesk paths that read a session or accept a form. */
export function isMemberPath(pathname: string): boolean {
  return ['/community', '/community/write', '/community/rules', '/community/admin', '/login', '/me', '/auth/callback'].includes(pathname) ||
    /^\/community\/[1-9]\d{0,14}(?:\/edit)?$/.test(pathname);
}

/** Preserve the old middleware matcher behavior for every existing nobase URL. */
export function skippedByOriginalMatcher(pathname: string): boolean {
  return /^\/(?:_next\/static|_next\/image|favicon.ico)/.test(pathname) ||
    /\.(?:svg|png|jpg|jpeg|gif|webp)$/.test(pathname);
}

function isTransferdeskAsset(pathname: string): boolean {
  // Do not allow arbitrary image extensions: /api/foo.png is still an API path.
  return pathname.startsWith('/_next/static/') ||
    /^\/transferdesk\/[a-zA-Z0-9/_-]+\.(?:svg|png|jpg|jpeg|webp|ico|woff2)$/.test(pathname);
}

export function routeRequest(hostHeader: string, rawPathname: string): RoutingDecision {
  const host = hostnameFromHost(hostHeader);
  const pathname = rawPathname.length > 1 ? rawPathname.replace(/\/$/, '') : rawPathname;
  if (SITE_HOSTS.aliases.some(value => value === host)) return { kind: 'redirect', pathname };

  if (SITE_HOSTS.transferdesk.some(value => value === host)) {
    if (isInformationPath(pathname)) return { kind: 'public', pathname, rewrite: true };
    if (isMemberPath(pathname)) return { kind: 'member', pathname, rewrite: true };
    if (isTransferdeskAsset(pathname)) return { kind: 'next' };
    return { kind: 'not-found' };
  }

  if (pathname === INTERNAL_PREFIX || pathname.startsWith(`${INTERNAL_PREFIX}/`)) {
    const publicPath = pathname.slice(INTERNAL_PREFIX.length) || '/';
    if (SITE_HOSTS.nobase.some(value => value === host)) return { kind: 'redirect', pathname: publicPath };
    if (isPreviewHost(host) && isInformationPath(publicPath)) {
      return { kind: 'public', pathname: publicPath, rewrite: false };
    }
    if (isPreviewHost(host) && isMemberPath(publicPath)) return { kind: 'member', pathname: publicPath, rewrite: false };
    return { kind: 'not-found' };
  }
  return { kind: skippedByOriginalMatcher(rawPathname) ? 'next' : 'session' };
}
