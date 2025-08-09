
import 'server-only';
import { cookies } from 'next/headers';
import { getAdminApp } from './firebase-admin';

// This function is now designed to work with a real, albeit simplified, auth flow.
export async function getUserIdFromCookie(): Promise<string | null> {
  const adminApp = getAdminApp();
  const sessionCookie = cookies().get('session')?.value;

  if (!sessionCookie) {
    // If there's no session cookie, there's no authenticated user.
    return null;
  }
  
  try {
     // Verify the session cookie to get the user's authentication details.
    const decodedIdToken = await adminApp.auth().verifySessionCookie(sessionCookie, true);
    return decodedIdToken.uid;
  } catch (error) {
    // If the cookie is invalid or expired, there's no authenticated user.
    console.error('Failed to verify session cookie:', error);
    return null;
  }
}
