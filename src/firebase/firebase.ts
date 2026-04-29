import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';
import { getStorage } from 'firebase/storage';

// Explicitly import side-effects to ensure registration
import 'firebase/auth';
import 'firebase/firestore';
import 'firebase/functions';
import 'firebase/storage';

import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const functions = getFunctions(app);
export const storage = getStorage(app);

// Critical Constraint: Test connection to Firestore on boot
async function testConnection() {
  try {
    // Try to reach the server to verify connectivity
    await getDocFromServer(doc(db, 'system', 'connection-test'));
  } catch (error) {
    if (error instanceof Error && (error.message.includes('offline') || error.message.includes('unavailable'))) {
      console.warn("Firestore connectivity warning: The client might be offline or the backend is unreachable. Retrying in background...");
    }
  }
}

testConnection();

// Use emulators if in development mode (optional, but good practice)
// if (process.env.NODE_ENV === 'development') {
//   import('firebase/auth').then(({ connectAuthEmulator }) => {
//     connectAuthEmulator(auth, 'http://localhost:9099');
//   });
//   import('firebase/firestore').then(({ connectFirestoreEmulator }) => {
//     connectFirestoreEmulator(db, 'localhost', 8080);
//   });
//   import('firebase/functions').then(({ connectFunctionsEmulator }) => {
//     connectFunctionsEmulator(functions, 'localhost', 5001);
//   });
// }
