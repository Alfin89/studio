
'use client';

import {
  onAuthStateChanged as onFirebaseAuthStateChanged,
  signOut,
  type User,
  signInAnonymously as firebaseSignInAnonymously,
} from 'firebase/auth';
import { auth } from './firebase';

export function onAuthStateChanged(callback: (user: User | null) => void) {
  return onFirebaseAuthStateChanged(auth, callback);
}

export function signInAnonymously() {
    return firebaseSignInAnonymously(auth);
}

export async function logout() {
  await signOut(auth);
}
