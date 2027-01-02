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
