
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getAuth } from 'firebase-admin/auth';
import { getAdminApp } from './lib/firebase-admin';

// Force the middleware to run on the Node.js runtime
export const runtime = 'nodejs';

async function checkAuth(request: NextRequest) {
    const idToken = request.cookies.get('idToken')?.value;

    if (!idToken) {
        return null;
    }

    try {
        const adminApp = getAdminApp();
        const decodedToken = await getAuth(adminApp).verifyIdToken(idToken);
        return decodedToken;
    } catch (error) {
        console.error('Error verifying token in middleware:', error);
        return null;
    }
}

export async function middleware(request: NextRequest) {
  const user = await checkAuth(request);

  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    if (!user) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('redirect', request.nextUrl.pathname)
      return NextResponse.redirect(loginUrl);
    }
  }

  if ((request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/register')) && user) {
     return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register'],
}
