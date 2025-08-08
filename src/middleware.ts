
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from 'firebase-admin';
import { adminApp } from './lib/firebase-admin';

async function verifyToken(token: string) {
    try {
        await auth(adminApp).verifyIdToken(token);
        return true;
    } catch (error) {
        console.error("Token verification failed:", error);
        return false;
    }
}

export async function middleware(request: NextRequest) {
  const tokenCookie = request.cookies.get('firebaseIdToken');
  const token = tokenCookie?.value;
  const { pathname } = request.nextUrl

  const isTokenValid = token ? await verifyToken(token) : false;

  if (pathname.startsWith('/dashboard') && !isTokenValid) {
    const url = request.nextUrl.clone()
    url.pathname = '/login';
    url.search = '';
    return NextResponse.redirect(url);
  }
    
  if ((pathname === '/login' || pathname === '/register') && isTokenValid) {
     const url = request.nextUrl.clone()
     url.pathname = '/dashboard';
     url.search = '';
     return NextResponse.redirect(url)
  }

  // Add the user token to the request headers for server components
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
  runtime: 'nodejs', // Specify the runtime here
}
