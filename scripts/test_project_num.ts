
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";

async function run() {
    const projectNumber = "694992290003";
    const appletId = "0bec27bf-4c7a-408d-a642-2b7dc033e917";
    const dbId = `ai-studio-${appletId}`;

    console.log(`Testing with project number: ${projectNumber} and db: ${dbId}`);
    try {
        const app = admin.initializeApp({ projectId: projectNumber }, "num-test");
        const db = getFirestore(app, dbId);
        const collections = await db.listCollections();
        console.log("Success! Collections:", collections.map(c => c.id));
    } catch (e: any) {
        console.log("Failed:", e.message);
    }
}

run();
