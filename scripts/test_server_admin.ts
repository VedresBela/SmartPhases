
import admin from 'firebase-admin';
import { readFileSync } from 'fs';

const firebaseConfig = JSON.parse(readFileSync("./firebase-applet-config.json", "utf-8"));

if (admin.apps.length === 0) {
    admin.initializeApp({
        projectId: firebaseConfig.projectId
    });
}

async function testAdmin() {
    console.log("Testing Admin SDK with project:", firebaseConfig.projectId);
    console.log("Database ID:", firebaseConfig.firestoreDatabaseId);
    
    const db = admin.firestore();
    
    try {
        const snap = await db.collection('users').limit(1).get();
        console.log("Success! Found:", snap.size);
    } catch (e: any) {
        console.error("Failed:", e.message);
    }
}

testAdmin();
