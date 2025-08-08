
'use client';
import { onAuthStateChanged } from '@/lib/auth-client';
import { setCookie } from 'cookies-next';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

// This component handles the token exchange between client and server.
export default function AuthPage() {
  const [message, setMessage] = useState('Authenticating...');
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (user) => {
      if (user) {
        setMessage('Verifying user...');
        try {
          const token = await user.getIdToken();
          // The cookie is set to be accessible by the server-side middleware
          setCookie('idToken', token, { path: '/', maxAge: 60 * 60 * 24 });
          setMessage('Authentication successful! Redirecting...');
          router.push('/dashboard');
        } catch (error) {
          setMessage('Error getting token. Please try logging in again.');
          console.error('Token error:', error);
          router.push('/login');
        }
      } else {
        // If there's no user, redirect to login
        router.push('/login');
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="text-2xl font-semibold">{message}</div>
    </div>
  );
}
