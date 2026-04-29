
import admin from 'firebase-admin';

const projects = [
    "gen-lang-client-0380461014",
    "694992290003",
    "298499329562",
    "ai-studio-0bec27bf-4c7a-408d-a642-2b7dc033e917"
];

const databases = [
    "(default)",
    "ai-studio-0bec27bf-4c7a-408d-a642-2b7dc033e917"
];

async function scan() {
    for (const p of projects) {
        console.log(`\n--- Project: ${p} ---`);
        for (const d of databases) {
            console.log(`Checking database: ${d}...`);
            const appName = `app-${p}-${d}`;
            try {
                const app = admin.initializeApp({ projectId: p }, appName);
                const { getFirestore } = await import('firebase-admin/firestore');
                const db = getFirestore(app, d);
                const users = await db.collection('users').limit(1).get();
                console.log(` SUCCESS! Found ${users.size} users in p:${p}, d:${d}`);
            } catch (e: any) {
                console.log(` FAILED p:${p}, d:${d} - ${e.message.split('\n')[0]}`);
            }
        }
    }
}

scan();
