import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";
import fs from "fs";

const firebaseConfig = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function check() {
  const snap = await getDocs(collection(db, "bugReports"));
  const openBugs = [];
  snap.forEach(doc => {
    const data = doc.data();
    if (data.status !== 'fixed') {
      openBugs.push({ id: doc.id, platform: data.platform, description: data.description || data.errorDescription, content: data.content, userMsg: data.developerNotes });
    }
  });
  console.log('--- OPEN BUGS START ---');
  console.log(JSON.stringify(openBugs, null, 2));
  console.log('--- OPEN BUGS END ---');
  process.exit(0);
}
check();
