import { initializeApp } from "firebase/app";
import { getFirestore, doc, updateDoc } from "firebase/firestore";
import fs from "fs";

const firebaseConfig = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

async function fix() {
  const bugIds = [
    "Lq44az2cvMTcfngEDHli",
    "b0aEP6v25mO9PNEwOGhk",
    "bSUeWLMQMVtAGHgwqfK9"
  ];

  for (const id of bugIds) {
    console.log(`Fixing bug: ${id}...`);
    await updateDoc(doc(db, "bugReports", id), {
      status: "fixed",
      developerNotes: "Instagram Carousel fejlesztések elvégezve: Lapozható UI, Első kép fallback, Szöveg a képen opció, Betűtípus választás és Slide-specifikus újragenerálás (1 kredit).",
      resolvedAt: new Date().toISOString()
    });
  }
  console.log("All bugs fixed in DB.");
  process.exit(0);
}
fix();
