
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getAdminApp } from './lib/firebase-admin';
import { getAuth } from 'firebase-admin/auth';

export const runtime = 'nodejs';

async function verifyAuth(request: NextRequest) {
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
        // If token is invalid, clear the cookie
        const response = NextResponse.next();
        response.cookies.set('idToken', '', { maxAge: -1 });
        return null;
    }
}

export async function middleware(request: NextRequest) {
    const user = await verifyAuth(request);

    const isAuthPage = request.nextUrl.pathname.startsWith('/login') || request.nextUrl.pathname.startsWith('/register');
    const isDashboardPage = request.nextUrl.pathname.startsWith('/dashboard');

    if (isDashboardPage && !user) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirect', request.nextUrl.pathname);
        const response = NextResponse.redirect(loginUrl);
        response.cookies.set('idToken', '', { maxAge: -1 });
        return response;
    }

    if (isAuthPage && user) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/register'],
}
