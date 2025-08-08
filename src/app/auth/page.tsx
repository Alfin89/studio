
'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { onAuthStateChanged } from '@/lib/auth-client';
import { setCookie, deleteCookie, getCookie } from 'cookies-next';

export default function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (user) => {
      if (user) {
        try {
          // Force refresh the token to get the latest claims.
          const token = await user.getIdToken(true);
          const currentToken = getCookie('firebaseIdToken');
          
          // Only set cookie if it's different to avoid unnecessary middleware runs
          if (token !== currentToken) {
              setCookie('firebaseIdToken', token, {
                path: '/',
                maxAge: 60 * 60 * 24, // 1 day
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
              });
          }

          const redirectTo = searchParams.get('redirectTo') || '/dashboard';
          router.push(redirectTo);

        } catch (error) {
          console.error('Error getting ID token:', error);
          deleteCookie('firebaseIdToken', { path: '/' });
          router.push('/login');
        }
      } else {
        // User is signed out
        deleteCookie('firebaseIdToken', { path: '/' });
        router.push('/login');
      }
    });

    return () => unsubscribe();
  }, [router, searchParams]);

  return (
    <div className="flex h-screen items-center justify-center">
      <p>Authenticating...</p>
    </div>
  );
}
