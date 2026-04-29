
import axios from 'axios';

const apiKey = "AIzaSyC95AB5iX9napRf3YAtlOX2cD0EF71Rwqg";
const projectId = "gen-lang-client-0380461014";
const sourceDb = "ai-studio-0bec27bf-4c7a-408d-a642-2b7dc033e917";
const referer = "https://gen-lang-client-0380461014.firebaseapp.com/";

async function testRest() {
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${sourceDb}/documents/users?key=${apiKey}`;
    try {
        const res = await axios.get(url, {
            headers: { 'Referer': referer }
        });
        console.log("Success! Data:", JSON.stringify(res.data, null, 2).substring(0, 100));
    } catch (e: any) {
        console.error("Failed:", e.response?.status, e.response?.data || e.message);
    }
}

testRest();
