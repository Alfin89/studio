
import 'server-only';
import { cookies } from 'next/headers';
import { getAdminApp } from './firebase-admin';

export async function getUserIdFromCookie(): Promise<string | null> {
  const sessionCookie = cookies().get('session')?.value;
  if (!sessionCookie) return null;
  
  try {
    const decodedIdToken = await getAdminApp().auth().verifySessionCookie(sessionCookie, true);
    return decodedIdToken.uid;
  } catch (error) {
    console.error('Failed to verify session cookie:', error);
    return null;
  }
}
