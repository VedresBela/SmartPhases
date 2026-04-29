
import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'fs';

const firebaseConfig = JSON.parse(readFileSync("./firebase-applet-config.json", "utf-8"));

if (!admin.apps.length) {
    admin.initializeApp({
        projectId: firebaseConfig.projectId
    });
}

async function run() {
    const dbId = firebaseConfig.firestoreDatabaseId;
    console.log(`ProjectId: ${firebaseConfig.projectId}`);
    console.log(`DatabaseId: ${dbId}`);
    
    try {
        const db = getFirestore(admin.apps[0]!, dbId);
        const colls = await db.listCollections();
        console.log("Root collections:", colls.map(c => c.id));
    } catch (e: any) {
        console.error("Error:", e.message);
    }
}
run();
