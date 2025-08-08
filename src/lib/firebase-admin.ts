
import * as admin from 'firebase-admin';

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY)
  : undefined;

if (!admin.apps.length) {
    try {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount!),
            projectId: 'affiliate-arsenal-jofm2',
        });
    } catch (e: any) {
        if (e.code === 'app/duplicate-app') {
            // This can happen in development with hot-reloading
            console.warn('Firebase admin app already initialized.');
        } else {
             console.error('Firebase admin initialization error', e.stack);
        }
    }
}


export const adminApp = admin.app();
