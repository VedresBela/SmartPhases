
import axios from 'axios';

async function verify() {
    try {
        console.log("Checking Local API connection...");
        const res = await axios.get('http://localhost:3000/api/health');
        console.log("Server Health:", res.data);
        
        // Let's see if we have some dev endpoints for bugs
        const bugs = await axios.get('http://localhost:3000/api/dev/bugs').catch(() => ({ data: [] }));
        console.log("Bugs available via Local API:", bugs.data.length);
    } catch (e: any) {
        console.log("Local API not accessible or endpoint missing:", e.message);
    }
}
verify();
