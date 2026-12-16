import { NextResponse } from 'next/server.js';

const publicPaths = [
  '/',
  '/login',
  '/careers',
  '/register',
  '/onboarding',
  '/forgot-password',
  '/education',
  '/userrs',
  '/privacy-policy',
  '/404',
  '/terms-of-service',
  '/learn',
  '/competitions',
  '/enterprise',
  '/explorers',
  '/guides',
  '/practice',
  '/tutorials',
];

const challengePathRegex =
  /^\/challenges\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}(?:\/.*)?$/;

export function isPublicRoute(pathname) {
  if (publicPaths.some((p) => (p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(`${p}/`)))) {
    return true;
  }
  return challengePathRegex.test(pathname);
}

export function middleware(req) {
  const { pathname } = req.nextUrl;

  // Exclude Next.js internals, API routes, and static assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/static') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  const idToken = req.cookies.get('idToken');

  if (!idToken || !idToken.value) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/:path*',
};
