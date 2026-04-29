
import axios from 'axios';
async function run() {
  try {
    const res = await axios.get('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/email', {
      headers: { 'Metadata-Flavor': 'Google' }
    });
    console.log('SA Email:', res.data);
  } catch (e: any) {
    console.log('Failed to get SA:', e.message);
  }
}
run();
