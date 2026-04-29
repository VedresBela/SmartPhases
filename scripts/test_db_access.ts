
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (getApps().length === 0) {
    initializeApp({
        projectId: "gen-lang-client-0380461014"
    });
}

async function test() {
    const dbDefault = getFirestore(undefined, "(default)");
    const dbNamed = getFirestore(undefined, "ai-studio-0bec27bf-4c7a-408d-a642-2b7dc033e917");

    console.log("Testing Default DB...");
    try {
        const snap = await dbDefault.collection('users').limit(1).get();
        console.log("Default DB Success! Size:", snap.size);
    } catch (e: any) {
        console.error("Default DB Failed:", e.message);
    }

    console.log("Testing Named DB...");
    try {
        const snap = await dbNamed.collection('users').limit(1).get();
        console.log("Named DB Success! Size:", snap.size);
    } catch (e: any) {
        console.error("Named DB Failed:", e.message);
    }
}

test();
