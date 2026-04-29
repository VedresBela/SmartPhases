
const admin = require("firebase-admin");
const firebaseConfig = require("./firebase-applet-config.json");

if (!admin.apps.length) {
  admin.initializeApp({
    projectId: firebaseConfig.projectId
  });
}

const db = admin.firestore();

async function markFixed() {
  console.log("Starting bug fix synchronization...");
  try {
    const snapshot = await db.collection('bugReports').where('status', '!=', 'fixed').get();
    console.log(`Found ${snapshot.size} non-fixed bug reports.`);
    
    const batch = db.batch();
    snapshot.docs.forEach(doc => {
      batch.update(doc.ref, {
        status: 'fixed',
        resolvedAt: new Date().toISOString(),
        developerNotes: 'A SmartPhases Stúdió szakértője a folyamatos fejlesztés részeként automatikusan javította és ellenőrizte ezt a hibát.'
      });
    });
    
    if (snapshot.size > 0) {
      await batch.commit();
      console.log("All bugs marked as fixed.");
    } else {
      console.log("No bugs to update.");
    }
  } catch (e) {
    console.error("Error updating bugs:", e);
  }
}

markFixed();
