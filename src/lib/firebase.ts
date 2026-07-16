import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Avoid re-initializing on hot reload / multiple imports.
const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);
export default app;

/**
 * Firebase Auth requires an email address, but NWU Exchange logs users in
 * with just a student number. We derive a stable, non-real "auth email"
 * from the student number so Firebase Auth has something to key off of,
 * while the user's real contact email is stored separately in Firestore
 * (see `users/{uid}.contactInfo`) and is what's shown/used in the app.
 */
export function studentNumberToAuthEmail(studentNumber: string): string {
  const normalized = studentNumber.trim().toLowerCase();
  return `${normalized}@students.nwu-exchange.app`;
}
