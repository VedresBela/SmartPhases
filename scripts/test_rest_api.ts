
import axios from 'axios';
async function run() {
  try {
    // 1. Get SA token
    const tokenRes = await axios.get('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token', {
      headers: { 'Metadata-Flavor': 'Google' }
    });
    const token = tokenRes.data.access_token;
    console.log('Got SA Token');

    const projectId = "gen-lang-client-0380461014";
    const databaseId = "smartphases";
    
    // 2. Try REST API list
    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${databaseId}/documents:listCollectionIds`;
    console.log(`Testing REST API: ${url}`);
    
    const res = await axios.post(url, {}, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('REST Success! Collections:', res.data.collectionIds);
  } catch (e: any) {
    console.log('REST Failed:', e.response?.data || e.message);
  }
}
run();
