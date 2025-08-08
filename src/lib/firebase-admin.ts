
import * as admin from 'firebase-admin';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

// This function ensures that we only initialize the app once.
export function getAdminApp() {
    if (admin.apps.length > 0) {
        return admin.apps[0]!;
    }
    
    if (!serviceAccount) {
        throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.');
    }

    try {
        return admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            projectId: 'affiliate-arsenal-jofm2',
        });
    } catch (e: any) {
        // In some environments, like serverless functions, the app might be initialized
        // in a different context. We check for the duplicate app error.
        if (e.code === 'app/duplicate-app') {
            console.warn('Firebase admin app already initialized in a different context.');
            return admin.app();
        }
        console.error('Firebase admin initialization error', e.stack);
        throw e; // Rethrow the error if it's not a duplicate app error
    }
}
