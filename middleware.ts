import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase-middleware'
import { INTERNAL_PREFIX, TRANSFERDESK_ORIGIN, routeRequest } from '@/lib/transferdesk/routing'
import { transferdeskNotFound } from '@/lib/transferdesk/responses'

export async function middleware(request: NextRequest) {
  const decision = routeRequest(request.headers.get('host') ?? '', request.nextUrl.pathname)
  if (decision.kind === 'redirect') {
    const target = new URL(TRANSFERDESK_ORIGIN)
    target.pathname = decision.pathname
    target.search = request.nextUrl.search
    return NextResponse.redirect(target, 308)
  }
  if (decision.kind === 'not-found') return transferdeskNotFound()
  if (decision.kind === 'next') return NextResponse.next()
  if (decision.kind === 'public') {
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new NextResponse(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
    }
    const url = request.nextUrl.clone()
    url.pathname = INTERNAL_PREFIX + (decision.pathname === '/' ? '' : decision.pathname)
    const response = decision.rewrite ? NextResponse.rewrite(url) : NextResponse.next()
    // Only the canonical domain in a production deployment may be indexed.
    if (!decision.rewrite || process.env.VERCEL_ENV !== 'production') {
      response.headers.set('X-Robots-Tag', 'noindex')
    }
    return response
  }
  return await updateSession(request)
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    // Keep nobase assets outside middleware; catch all transferdesk paths.
    { source: '/:path*', has: [{ type: 'host', value: '(www\\.)?transferdesk\\.net' }] },
    '/td/:path*',
  ],
}
