import axios from 'axios';
import { GoogleAuth } from 'google-auth-library';

const projectId = "gen-lang-client-0380461014";
const sourceDatabaseId = "ai-studio-0bec27bf-4c7a-408d-a642-2b7dc033e917";
const targetDatabaseId = "smartphases";

async function getAccessToken() {
    try {
        const auth = new GoogleAuth({
            scopes: ['https://www.googleapis.com/auth/datastore', 'https://www.googleapis.com/auth/cloud-platform']
        });
        const client = await auth.getClient();
        const res = await client.getAccessToken();
        return res.token;
    } catch (e: any) {
        console.error("Failed to get token:", e.message);
        return null;
    }
}

async function fetchDocuments(database: string, collection: string, token: string) {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${database}/documents/${collection}?pageSize=500`;
    try {
        const res = await axios.get(url, {
            headers: { 
                'Authorization': `Bearer ${token}`
            }
        });
        return res.data.documents || [];
    } catch (e: any) {
        if (e.response?.status === 404) return [];
        console.error(`\n[READ ERROR] ${collection} @ ${database}: ${e.response?.status} - ${e.response?.data?.error?.message || e.message}`);
        return [];
    }
}

async function writeDocument(database: string, collection: string, docId: string, fields: any, token: string) {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${database}/documents/${collection}/${docId}`;
    try {
        await axios.patch(url, { fields }, {
            headers: { 
                'Authorization': `Bearer ${token}`
            }
        });
        process.stdout.write('.');
    } catch (e: any) {
        console.error(`\n[WRITE ERROR] ${docId} @ ${database}/${collection}: ${e.response?.status} - ${e.response?.data?.error?.message || e.message}`);
    }
}

async function migrateEverything() {
    const collections = [
        'settings',
        'assets',
        'users', 
        'bugReports', 
        'tickets', 
        'system_intelligence', 
        'auditLogs', 
        'brand_kits',
        'generated_content'
    ];
    
    console.log(`\n🚀 AUTHORIZED MIGRATION STARTING (REST API)`);
    console.log(`SOURCE: ${sourceDatabaseId}`);
    console.log(`TARGET: ${targetDatabaseId}\n`);

    const token = await getAccessToken();
    if (!token) {
        console.error("No authorization token. Aborting.");
        return;
    }

    for (const coll of collections) {
        console.log(`\n📂 Collection: ${coll}`);
        const docs = await fetchDocuments(sourceDatabaseId, coll, token);
        console.log(`Found: ${docs.length} documents.`);

        for (const doc of docs) {
            const parts = doc.name.split('/');
            const docId = parts[parts.length - 1];
            await writeDocument(targetDatabaseId, coll, docId, doc.fields, token);
            
            // Subcollections for users
            if (coll === 'users') {
                const subCollections = [
                    'brandKits', 'creditHistory', 'transactions', 'social_accounts',
                    'style_profiles', 'calendar_summaries'
                ];
                for (const sub of subCollections) {
                    const subPath = `${coll}/${docId}/${sub}`;
                    const subDocs = await fetchDocuments(sourceDatabaseId, subPath, token);
                    if (subDocs.length > 0) {
                        process.stdout.write(`\n  ↳ [${sub}] `);
                        for (const sd of subDocs) {
                            const sdParts = sd.name.split('/');
                            const sdId = sdParts[sdParts.length - 1];
                            await writeDocument(targetDatabaseId, subPath, sdId, sd.fields, token);
                            
                            // Nested style profile subcollections
                            if (sub === 'style_profiles') {
                                const pPath = `${subPath}/${sdId}/platforms`;
                                const pDocs = await fetchDocuments(sourceDatabaseId, pPath, token);
                                for (const pd of pDocs) {
                                    const pdId = pd.name.split('/').pop()!;
                                    await writeDocument(targetDatabaseId, pPath, pdId, pd.fields, token);
                                    
                                    const postsPath = `${pPath}/${pdId}/posts`;
                                    const postDocs = await fetchDocuments(sourceDatabaseId, postsPath, token);
                                    for (const post of postDocs) {
                                        const postId = post.name.split('/').pop()!;
                                        await writeDocument(targetDatabaseId, postsPath, postId, post.fields, token);
                                    }
                                }
                            }

                            // Nested brandKit subcollections
                            if (sub === 'brandKits') {
                                const fPath = `${subPath}/${sdId}/folders`;
                                const fDocs = await fetchDocuments(sourceDatabaseId, fPath, token);
                                for (const fd of fDocs) {
                                    const fdId = fd.name.split('/').pop()!;
                                    await writeDocument(targetDatabaseId, fPath, fdId, fd.fields, token);
                                }
                                const mPath = `${subPath}/${sdId}/media`;
                                const mDocs = await fetchDocuments(sourceDatabaseId, mPath, token);
                                for (const md of mDocs) {
                                    const mdId = md.name.split('/').pop()!;
                                    await writeDocument(targetDatabaseId, mPath, mdId, md.fields, token);
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    console.log("\n\n✅ MIGRATION COMPLETED!");
}

migrateEverything();
