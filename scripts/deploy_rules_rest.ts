import axios from 'axios';
import fs from 'fs';

async function run() {
  try {
    const tokenRes = await axios.get('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token', {
      headers: { 'Metadata-Flavor': 'Google' }
    });
    const token = tokenRes.data.access_token;
    
    const projectId = "gen-lang-client-0380461014";
    const rules = fs.readFileSync('firestore.rules', 'utf8');

    const createRes = await axios.post(
      `https://firebaserules.googleapis.com/v1/projects/${projectId}/rulesets`,
      { source: { files: [{ name: 'firestore.rules', content: rules }] } },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const rulesetName = createRes.data.name;
    console.log('Created ruleset:', rulesetName);

    // According to https://firebase.google.com/docs/firestore/security/using-rest-api
    // release name format for non-default database:
    // projects/{project_id}/releases/cloud.firestore/{database_id}
    const releaseName = `projects/${projectId}/releases/cloud.firestore/smartphases`;
    
    console.log(`Checking if release ${releaseName} exists...`);
    let releaseExists = false;
    try {
      await axios.get(`https://firebaserules.googleapis.com/v1/${releaseName}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      releaseExists = true;
    } catch(e) {}

    if (releaseExists) {
        const updateRes = await axios.patch(
          `https://firebaserules.googleapis.com/v1/${releaseName}`,
          { name: releaseName, rulesetName },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('Release updated for smartphases database');
    } else {
        const createReleaseRes = await axios.post(
          `https://firebaserules.googleapis.com/v1/projects/${projectId}/releases`,
          { name: releaseName, rulesetName },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        console.log('Release created for smartphases database');
    }
    
  } catch (e: any) {
    console.log('Error:', e.response?.data || e.message);
  }
}
run();
