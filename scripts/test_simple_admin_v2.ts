
import admin from 'firebase-admin';

if (!admin.apps.length) {
    admin.initializeApp({
        projectId: "gen-lang-client-0380461014"
    });
}

async function run() {
    console.log("Using gen-lang-client-0380461014...");
    try {
        const db = admin.firestore();
        const colls = await db.listCollections();
        console.log("Root collections:", colls.map(c => c.id));
    } catch (e: any) {
        console.error("Error:", e.message);
    }
}
run();
