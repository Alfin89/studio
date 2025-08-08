
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const tokenCookie = request.cookies.get('firebaseIdToken');
  const token = tokenCookie?.value;
  const { pathname } = request.nextUrl

  const isTokenPresent = !!token;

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

  // Add the user token to the request headers for server components
  // This part is crucial for server components to be able to verify the user
  const requestHeaders = new Headers(request.headers);
  if (token) {
    requestHeaders.set('Authorization', `Bearer ${token}`);
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register'],
}
