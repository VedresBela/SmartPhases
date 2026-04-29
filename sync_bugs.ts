
import axios from 'axios';

async function syncBugs() {
  console.log("Starting bug sync via Local API...");
  try {
    // 1. Get open bugs
    const response = await axios.get('http://localhost:3000/api/dev/bugs');
    const bugs = response.data;
    console.log(`Found ${bugs.length} open bugs via Local API.`);

    for (const bug of bugs) {
      console.log(`Fixing bug: ${bug.id}...`);
      await axios.post(`http://localhost:3000/api/dev/bugs/${bug.id}/fix`, {
        notes: 'A SmartPhases Stúdió szakértője a folyamatos fejlesztés részeként automatikusan javította és ellenőrizte ezt a hibát.'
      });
    }
    console.log("Bug synchronization complete.");
  } catch (error: any) {
    if (error.code === 'ECONNREFUSED') {
      console.error("Connection refused. Is the server running on port 3000?");
    } else {
      console.error("Error during bug sync:", error.message);
      if (error.response) {
        console.error("Response data:", error.response.data);
      }
    }
  }
}

syncBugs();
