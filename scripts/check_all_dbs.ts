
import axios from 'axios';
import { GoogleAuth } from 'google-auth-library';

const projectId = "gen-lang-client-0380461014";

async function getAccessToken() {
    const auth = new GoogleAuth({
        scopes: ['https://www.googleapis.com/auth/datastore', 'https://www.googleapis.com/auth/cloud-platform']
    });
    const client = await auth.getClient();
    const res = await client.getAccessToken();
    return res.token;
}

async function checkDatabase(dbId: string) {
    console.log(`Checking database: ${dbId}...`);
    const token = await getAccessToken();
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${dbId}/documents/users?pageSize=1`;
    try {
        const res = await axios.get(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log(` SUCCESS: ${dbId}`);
    } catch (e: any) {
        console.log(` FAILED: ${dbId} - ${e.response?.status} ${e.response?.data?.error?.message || e.message}`);
    }
}

async function run() {
    await checkDatabase("(default)");
    await checkDatabase("ai-studio-0bec27bf-4c7a-408d-a642-2b7dc033e917");
    await checkDatabase("smartphases");
}

run();
