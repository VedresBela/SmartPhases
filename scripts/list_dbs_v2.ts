
import axios from 'axios';

async function run() {
    try {
        const tokenRes = await axios.get('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token', {
            headers: { 'Metadata-Flavor': 'Google' }
        });
        const token = tokenRes.data.access_token;
        
        const projectIdRes = await axios.get('http://metadata.google.internal/computeMetadata/v1/project/project-id', {
            headers: { 'Metadata-Flavor': 'Google' }
        });
        const projectId = projectIdRes.data;
        console.log("Runner Project ID:", projectId);

        const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases`;
        try {
            const res = await axios.get(url, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log("Databases in Runner Project:", JSON.stringify(res.data, null, 2));
        } catch (e: any) {
            console.log("Could not list Runner databases:", e.response?.status, e.response?.data?.error?.message);
        }

        // Also try the gen-lang one
        const genLangId = "gen-lang-client-0380461014";
        const url2 = `https://firestore.googleapis.com/v1/projects/${genLangId}/databases`;
        try {
            const res2 = await axios.get(url2, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log("Databases in Gen-Lang Project:", JSON.stringify(res2.data, null, 2));
        } catch (e: any) {
            console.log("Could not list Gen-Lang databases:", e.response?.status, e.response?.data?.error?.message);
        }

    } catch (e: any) {
        console.error("Error:", e.response?.data || e.message);
    }
}

run();
