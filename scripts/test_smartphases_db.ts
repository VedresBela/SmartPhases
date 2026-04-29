
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";

async function run() {
    const pId = "gen-lang-client-0380461014";
    const dbId = "smartphases";

    console.log(`Testing with project: ${pId} and db: ${dbId}`);
    try {
        const app = admin.initializeApp({ projectId: pId }, "smart-test");
        const db = getFirestore(app, dbId);
        const collections = await db.listCollections();
        console.log("Success! Collections:", collections.map(c => c.id));
    } catch (e: any) {
        console.log("Failed:", e.message);
    }
}

run();
