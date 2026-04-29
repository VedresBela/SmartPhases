
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';

const firebaseConfig = JSON.parse(readFileSync("./firebase-applet-config.json", "utf-8"));

admin.initializeApp({
  projectId: firebaseConfig.projectId
});

async function checkSub() {
    const db = getFirestore();
    console.log("Checking (default) via standard admin.getFirestore()...");
    try {
        const collections = await db.listCollections();
        console.log("Collections found:", collections.map(c => c.id));
        
        const bugReportsSnap = await db.collection('bugReports').limit(5).get();
        console.log("Bug reports found:", bugReportsSnap.size);
    } catch (e: any) {
        console.error("Error:", e.message);
    }
}

checkSub();
