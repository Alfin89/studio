
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const tokenCookie = request.cookies.get('firebaseIdToken');
  const { pathname } = request.nextUrl

  const isTokenPresent = !!tokenCookie;

  if (pathname.startsWith('/dashboard') && !isTokenPresent) {
    const url = request.nextUrl.clone()
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
    
  if ((pathname === '/login' || pathname === '/register') && isTokenPresent) {
     const url = request.nextUrl.clone()
     url.pathname = '/dashboard';
     url.search = '';
     return NextResponse.redirect(url)
  }

  // Add the user token to the request headers for server components.
  // This is crucial for server components to be able to verify the user.
  const requestHeaders = new Headers(request.headers);
  if (tokenCookie) {
    requestHeaders.set('Authorization', `Bearer ${tokenCookie.value}`);
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  // The matcher is crucial for Next.js to know which routes to apply the middleware on.
  // We are protecting the dashboard and its sub-pages, and also handling redirection
  // for already logged-in users trying to access login/register.
  matcher: ['/dashboard/:path*', '/login', '/register'],
}
