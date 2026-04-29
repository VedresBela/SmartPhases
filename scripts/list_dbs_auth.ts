
import axios from 'axios';
import { GoogleAuth } from 'google-auth-library';

async function listDbs() {
    const auth = new GoogleAuth({
        scopes: ['https://www.googleapis.com/auth/cloud-platform']
    });
    const client = await auth.getClient();
    const tokenRes = await client.getAccessToken();
    const token = tokenRes.token;

    const projectId = "gen-lang-client-0380461014";
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases`;

    try {
        const res = await axios.get(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        console.log("Databases:", JSON.stringify(res.data, null, 2));
    } catch (e: any) {
        console.error("Failed to list databases:", e.response?.data || e.message);
    }
}

listDbs();
