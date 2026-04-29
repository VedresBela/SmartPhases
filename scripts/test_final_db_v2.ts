
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";

async function run() {
    const pId = "gen-lang-client-0380461014";
    const appletId = "0bec27bf-4c7a-408d-a642-2b7dc033e917";
    const dbId = `ai-studio-${appletId}`;

    console.log(`Testing with project: ${pId} and db: ${dbId}`);
    try {
        const app = admin.initializeApp({ projectId: pId }, "final-test");
        const db = getFirestore(app, dbId);
        // Using get() instead of listCollections() as it's often more reliable for initial check
        const doc = await db.collection('test').doc('ping').get();
        console.log("Success! Reached Firestore.");
    } catch (e: any) {
        console.log("Failed:", e.message);
    }
}

run();
