
'use client';

import {
  onAuthStateChanged as onFirebaseAuthStateChanged,
  signOut,
  type User,
} from 'firebase/auth';
import { auth } from './firebase';

export function onAuthStateChanged(callback: (user: User | null) => void) {
  return onFirebaseAuthStateChanged(auth, callback);
}

export async function logout() {
  await signOut(auth);
}
