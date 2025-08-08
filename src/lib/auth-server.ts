
import 'server-only';
import { cookies } from 'next/headers';
import { getAdminApp } from './firebase-admin';

const adminAuth = getAdminApp().auth();

export async function getUserIdFromCookie(): Promise<string | null> {
  const cookieStore = cookies();
  const idToken = cookieStore.get('idToken')?.value;

  if (!idToken) {
    return null;
  }

  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    return decodedToken.uid;
  } catch (error) {
    console.error('Error verifying ID token:', error);
    return null;
  }
}
