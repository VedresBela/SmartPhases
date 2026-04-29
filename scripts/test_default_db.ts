
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (getApps().length === 0) {
    initializeApp({
        projectId: "gen-lang-client-0380461014"
    });
}

async function testDefault() {
    const db = getFirestore(undefined, "(default)");
    console.log("Testing (default) database...");
    try {
        const collections = await db.listCollections();
        console.log("Collections in (default):", collections.map(c => c.id));
    } catch (e: any) {
        console.error("Failed to list collections in (default):", e.message);
    }
}

testDefault();
