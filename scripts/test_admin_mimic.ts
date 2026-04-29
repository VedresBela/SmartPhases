
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';

async function test() {
  try {
    const firebaseConfig = JSON.parse(readFileSync("./firebase-applet-config.json", "utf-8"));
    admin.initializeApp();
    console.log("Using Default Init (Auto-detect)");

    const db = getFirestore(firebaseConfig.firestoreDatabaseId);
    console.log("Using Database:", firebaseConfig.firestoreDatabaseId);
    
    const collections = await db.listCollections();
    console.log('Collections:', collections.map(c => c.id));
    
  } catch (error: any) {
    console.error('Admin Error:', error.message);
    if (error.stack) console.error(error.stack);
  }
}

test();
