
'use server';

// This file is deprecated and will be removed in a future version.
// Please use `lib/auth-client.ts` for client-side auth and `lib/firebase-admin` for server-side auth.

import { auth as clientAuth } from './firebase';

export const auth = clientAuth;
