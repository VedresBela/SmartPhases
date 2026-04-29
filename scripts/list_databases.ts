
import axios from 'axios';

const apiKey = "AIzaSyC95AB5iX9napRf3YAtlOX2cD0EF71Rwqg";
const projectId = "gen-lang-client-0380461014";

async function listDatabases() {
    try {
        const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases?key=${apiKey}`;
        const res = await axios.get(url);
        console.log("Databases:", JSON.stringify(res.data, null, 2));
    } catch (e: any) {
        console.error("Error listing databases:", e.response?.data || e.message);
    }
}

listDatabases();
