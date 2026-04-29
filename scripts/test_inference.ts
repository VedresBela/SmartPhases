
import admin from 'firebase-admin';

if (admin.apps.length === 0) {
    admin.initializeApp();
}

async function testInference() {
    try {
        const db = admin.firestore();
        const snap = await db.collection('users').limit(1).get();
        console.log("Success with inferred project! Size:", snap.size);
    } catch (e: any) {
        console.log("Failed with inferred project:", e.message);
    }
}

testInference();
