
import { initializeApp, getApp, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// We try to initialize with ambient credentials (ADC)
if (getApps().length === 0) {
    initializeApp({
        projectId: "gen-lang-client-0380461014"
    });
}

const sourceDb = getFirestore(undefined, "ai-studio-0bec27bf-4c7a-408d-a642-2b7dc033e917");
const targetDb = getFirestore(undefined, "smartphases");

async function migrateCollection(collName: string, path: string = "") {
    const fullPath = path ? `${path}/${collName}` : collName;
    console.log(`\n🔍 Scanning: ${fullPath}`);
    
    const sourceRef = sourceDb.collection(fullPath);
    const snapshot = await sourceRef.get();
    
    console.log(`Found ${snapshot.size} docs in ${fullPath}`);
    
    for (const doc of snapshot.docs) {
        const data = doc.data();
        const targetRef = targetDb.doc(`${fullPath}/${doc.id}`);
        await targetRef.set(data);
        process.stdout.write('.');
        
        // Deep migration for users
        if (collName === 'users' && !path) {
            const subColls = [
                'brandKits', 'creditHistory', 'transactions', 'social_accounts',
                'facebook', 'instagram', 'linkedin', 'wordpress', 'tiktok', 'threads'
            ];
            for (const sub of subColls) {
                await migrateCollection(sub, `users/${doc.id}`);
            }
        }
    }
}

async function run() {
    const mainColls = [
        'users', 'bugReports', 'tickets', 'system_intelligence', 
        'assets', 'settings', 'brand_kits', 'generated_content'
    ];
    
    console.log("🚀 STARTING ADMIN MIGRATION");
    try {
        for (const coll of mainColls) {
            await migrateCollection(coll);
        }
        console.log("\n\n✅ MIGRATION SUCCESSFUL");
    } catch (err: any) {
        console.error("\n\n❌ MIGRATION FAILED");
        console.error(err.message);
    }
}

run();
