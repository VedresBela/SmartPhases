
import { GoogleAuth } from 'google-auth-library';

async function getToken() {
    const auth = new GoogleAuth({
        scopes: 'https://www.googleapis.com/auth/cloud-platform'
    });
    const client = await auth.getClient();
    const token = await client.getAccessToken();
    console.log("Token obtained successfully:", token.token ? "YES" : "NO");
    console.log("Token:", token.token);
}

getToken();
