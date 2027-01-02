import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authSession = request.cookies.get('auth_session');

  // List of protected routes that require authentication
  const isProtectedRoute = pathname.startsWith('/student') ||
                           pathname.startsWith('/teacher') ||
                           pathname.startsWith('/admin') ||
                           pathname.startsWith('/settings') ||
                           pathname.startsWith('/revision');

  if (isProtectedRoute && !authSession) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If they are on the login page but already have a session, redirect to home.
  // Home page handles its own role-based redirects.
  if (pathname === '/login' && authSession) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/student/:path*',
    '/teacher/:path*',
    '/admin/:path*',
    '/settings/:path*',
    '/revision/:path*',
    '/login',
  ],
};
