
import { GoogleAuth } from 'google-auth-library';

async function getEmail() {
    const auth = new GoogleAuth({
        scopes: ['https://www.googleapis.com/auth/cloud-platform']
    });
    const client = await auth.getClient();
    const creds = await auth.getCredentials();
    console.log("Client Email:", creds.client_email);
}

getEmail();
