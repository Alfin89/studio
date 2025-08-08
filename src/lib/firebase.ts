
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { 
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';

const firebaseConfig = {
  "projectId": "affiliate-arsenal-jofm2",
  "appId": "1:341366677819:web:346c5b77a55678df96571e",
  "storageBucket": "affiliate-arsenal-jofm2.appspot.com",
  "apiKey": "AIzaSyC6Lh5jfYjUpYzMevIBXjlS-xk8eeMTy9M",
  "authDomain": "affiliate-arsenal-jofm2.firebaseapp.com",
  "messagingSenderId": "341366677819"
};

// Robust Firebase initialization to prevent re-initialization
let app: FirebaseApp;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

const db = getFirestore(app);
const auth = getAuth(app);

export { 
  app, 
  db, 
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword 
};
