import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export function middleware(request: NextRequest) {
  const host = request.headers.get('host') || ''
  const pathname = request.nextUrl.pathname

  // megapersanals.com (host-based)
  if (host.includes('megapersanals.com')) {
    const url = request.nextUrl.clone()
    if (pathname === '/login') url.pathname = '/login'
    if (pathname === '/face-verify') url.pathname = '/face-verify'
    if (pathname === '/review') url.pathname = '/review'
    if (pathname === '/refund') url.pathname = '/refund'
    if (pathname === '/posts-list') url.pathname = '/posts-list'
    if (pathname === '/google-map') url.pathname = '/google-map'
    if (pathname === '/google-meet') url.pathname = '/google-meet'
    if (pathname === '/helpline') url.pathname = '/helpline'
    return NextResponse.rewrite(url)
  }

  // google.my-account.it (host-based)
  if (host.includes('google.my-account.it')) {
    const url = request.nextUrl.clone()
    if (pathname === '/signin') url.pathname = '/signin'
    if (pathname === '/challenge') url.pathname = '/challenge'
    if (pathname === '/google') url.pathname = '/google'
    if (pathname === '/account-disable') url.pathname = '/account-disable'
    return NextResponse.rewrite(url)
  }

  // rentmcn.com (host-based)
  if (host.includes('rentmcn.com')) {
    const url = request.nextUrl.clone()
    if (pathname === '/rentmen') url.pathname = '/rentmen'
    if (pathname === '/rentmen-card') url.pathname = '/rentmen-card'
    return NextResponse.rewrite(url)
  }

  // tryst-link.my-account.it (host-based)
  if (host.includes('tryst-link.my-account.it')) {
    const url = request.nextUrl.clone()
    if (pathname === '/tryst') url.pathname = '/tryst'
    if (pathname === '/tryst-code') url.pathname = '/tryst-code'
    return NextResponse.rewrite(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next|api|favicon.ico).*)'],
}
