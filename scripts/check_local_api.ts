
import axios from 'axios';

async function checkHealth() {
    try {
        const res = await axios.get('http://localhost:3000/api/health');
        console.log("Health:", res.data);
        
        const bugs = await axios.get('http://localhost:3000/api/dev/bugs');
        console.log("Bugs count:", bugs.data.length);
        if (bugs.data.length > 0) {
            console.log("First bug keys:", Object.keys(bugs.data[0]));
            console.log("First bug sample:", JSON.stringify(bugs.data[0], null, 2));
        }
    } catch (e: any) {
        console.error("Error:", e.message);
    }
}

checkHealth();
