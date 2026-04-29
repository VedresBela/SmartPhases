
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";

async function run() {
    const pId = "gen-lang-client-0380461014";
    const dbs = ["ai-studio-0bec27bf-4c7a-408d-a642-2b7dc033e917", "smartphases", "default", "(default)"];

    for (const dbId of dbs) {
        console.log(`Testing with project: ${pId} and db: ${dbId}`);
        try {
            const app = admin.initializeApp({ projectId: pId }, `test-${dbId}`);
            const db = getFirestore(app, dbId === "(default)" ? undefined : dbId);
            const collections = await db.listCollections();
            console.log(`Success with ${dbId}! Collections:`, collections.map(c => c.id));
        } catch (e: any) {
            console.log(`Failed with ${dbId}:`, e.message);
        }
    }
}

run();
