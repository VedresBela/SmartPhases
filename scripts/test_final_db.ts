
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";

async function run() {
    const runnerProjectId = "ais-europe-west2-053d6cca1ceb4";
    const appletId = "0bec27bf-4c7a-408d-a642-2b7dc033e917";
    const dbId = `ai-studio-${appletId}`;

    console.log(`Testing runner project: ${runnerProjectId} with db: ${dbId}`);
    
    try {
        const app = admin.initializeApp({ projectId: runnerProjectId }, "runner-test");
        const db = getFirestore(app, dbId);
        const collections = await db.listCollections();
        console.log("Success! Collections:", collections.map(c => c.id));
    } catch (e: any) {
        console.log("Failed with runner project:", e.message);
    }

    const genLangProjectId = "gen-lang-client-0380461014";
    console.log(`Testing gen-lang project: ${genLangProjectId} with db: ${dbId}`);
    try {
        console.log("Testing default initialization (ADC)...");
        const app3 = admin.initializeApp({}, "adc-test");
        const db3 = getFirestore(app3, dbId);
        const collections3 = await db3.listCollections();
        console.log("Success! Collections (ADC):", collections3.map(c => c.id));
    } catch (e: any) {
        console.log("Failed with ADC:", e.message);
    }
}

run();
