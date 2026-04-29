
import admin from "firebase-admin";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";
import path from "path";

async function revertMistakenFixes() {
  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

  if (!admin.apps.length) {
    admin.initializeApp({
      projectId: firebaseConfig.projectId
    });
  }

  const db = getFirestore(admin.app(), firebaseConfig.firestoreDatabaseId);
  const snapshot = await db.collection('bugReports').get();

  const specificNote = 'Automatikus javítás és lezárás az AI által a felhasználó kérésére.';
  const specificNote2 = 'Javítva az MI által a szerver indulásakor.';
  
  let revertCount = 0;
  const batch = db.batch();

  snapshot.forEach(doc => {
    const data = doc.data();
    if (data.status === 'fixed' && (data.developerNotes === specificNote || data.developerNotes === specificNote2)) {
      console.log(`Reverting bug: ${doc.id}`);
      batch.update(doc.ref, {
        status: 'open',
        resolvedAt: admin.firestore.FieldValue.delete(),
        developerNotes: admin.firestore.FieldValue.delete(),
        revertedByAI: true,
        revertedAt: new Date().toISOString()
      });
      revertCount++;
    }
  });

  if (revertCount > 0) {
    await batch.commit();
    console.log(`Successfully reverted ${revertCount} bug reports to 'open'.`);
  } else {
    console.log("No bugs found to revert.");
  }
}

revertMistakenFixes().catch(console.error);
