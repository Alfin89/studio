
'use client';
import { onAuthStateChanged } from '@/lib/auth-client';
import { setCookie } from 'cookies-next';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getProfile } from '@/lib/db';
import { createProfileForNewUser } from '@/lib/actions';

// This component handles the token exchange and profile creation/verification.
export default function AuthPage() {
  const [message, setMessage] = useState('Authenticating...');
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (user) => {
      if (user) {
        setMessage('Verifying user...');
        try {
          // 1. Set session cookie
          const token = await user.getIdToken();
          setCookie('idToken', token, { path: '/', maxAge: 60 * 60 * 24 });
          
          // 2. Check if profile exists
          setMessage('Checking profile...');
          const profile = await getProfile(user.uid);
          
          if (!profile) {
            setMessage('Creating your profile...');
            // 3. If not, create it
            const result = await createProfileForNewUser({ uid: user.uid, email: user.email });
            if (!result.success) {
              throw new Error(result.message || 'Failed to create profile.');
            }
          }

          setMessage('Authentication successful! Redirecting...');
          router.push('/dashboard');
        } catch (error: any) {
          setMessage(`Error: ${error.message}. Please try logging in again.`);
          console.error('AuthPage error:', error);
          // Optional: redirect to login after a delay
          setTimeout(() => router.push('/login'), 3000);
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
