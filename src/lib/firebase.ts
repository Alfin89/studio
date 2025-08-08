
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { 
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';

const firebaseConfig = {
  "projectId": "affiliate-arsenal-jofm2",
  "appId": "1:341366677819:web:346c5b77a55678df96571e",
  "storageBucket": "affiliate-arsenal-jofm2.firebasestorage.app",
  "apiKey": "AIzaSyC6Lh5jfYjUpYzMevIBXjlS-xk8eeMTy9M",
  "authDomain": "affiliate-arsenal-jofm2.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "341366677819"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { 
  app, 
  db, 
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword 
};
