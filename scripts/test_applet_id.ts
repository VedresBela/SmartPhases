
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";

async function run() {
    const pId = "0bec27bf-4c7a-408d-a642-2b7dc033e917"; // Applet ID
    const dbId = `ai-studio-${pId}`;

    console.log(`Testing with Applet ID as project: ${pId} and db: ${dbId}`);
    try {
        const app = admin.initializeApp({ projectId: pId }, "applet-test");
        const db = getFirestore(app, dbId);
        const doc = await db.collection('test').doc('ping').get();
        console.log("Success! Reached Firestore.");
    } catch (e: any) {
        console.log("Failed:", e.message);
    }
}

run();
