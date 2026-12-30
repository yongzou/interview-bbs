import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_COOKIE_NAME, verifySessionToken } from '@/lib/auth';

const PUBLIC_PATHS = [
  '/login',
  '/register',
  '/admin',
  '/robots.txt',
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/logout',
  '/api/admin/login',
];

function withNoIndex(res: NextResponse): NextResponse {
  res.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  return res;
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (
    PUBLIC_PATHS.includes(pathname) ||
    pathname.startsWith('/_next/') ||
    pathname === '/favicon.ico'
  ) {
    return withNoIndex(NextResponse.next());
  }

  const cookie = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const session = await verifySessionToken(cookie);

  if (pathname.startsWith('/api/admin/')) {
    if (!session || session.role !== 'admin') {
      return withNoIndex(NextResponse.json({ error: 'Admin authentication required' }, { status: 401 }));
    }
    return withNoIndex(NextResponse.next());
  }

  if (session) {
    return withNoIndex(NextResponse.next());
  }

  if (pathname.startsWith('/api/')) {
    return withNoIndex(NextResponse.json({ error: 'Authentication required' }, { status: 401 }));
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = '/login';
  loginUrl.search = '';
  const nextPath = `${pathname}${search}`;
  if (nextPath && nextPath !== '/') {
    loginUrl.searchParams.set('next', nextPath);
  }
  return withNoIndex(NextResponse.redirect(loginUrl, 307));
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
