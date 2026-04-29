
import { initializeApp, getApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';

const firebaseConfig = JSON.parse(readFileSync("./firebase-applet-config.json", "utf-8"));

if (getApps().length === 0) {
    initializeApp({
        projectId: firebaseConfig.projectId
    });
}

async function testExact() {
    const app = getApp();
    console.log("App initialized for:", firebaseConfig.projectId);
    const dbId = "smartphases";
    console.log("Database ID:", dbId);
    
    const db = getFirestore(app, dbId);
    
    try {
        const snap = await db.collection('users').limit(1).get();
        console.log("SUCCESS! Found:", snap.size);
    } catch (e: any) {
        console.error("FAILED:", e.message);
    }
}

testExact();
