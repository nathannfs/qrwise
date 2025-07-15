import { NextResponse } from 'next/server';

export function middleware() {
  // For now, let the client-side handle auth redirects
  // The middleware will be updated when we implement server-side auth checks
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/login',
    '/register',
  ],
}; 