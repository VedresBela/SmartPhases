import axios from 'axios';
async function check() {
  try {
    const res = await axios.get('http://metadata.google.internal/computeMetadata/v1/project/project-id', {
      headers: { 'Metadata-Flavor': 'Google' }
    });
    console.log("ACTUAL_PROJECT_ID:", res.data);
  } catch (e) {
    console.error("Failed to get project ID from metadata server:", e.message);
  }
}
check();
