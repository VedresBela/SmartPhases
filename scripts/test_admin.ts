
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

async function test() {
  try {
    initializeApp({
      projectId: 'gen-lang-client-0380461014'
    });
    const db = getFirestore('smartphases');
    const collections = await db.listCollections();
    console.log('Collections:', collections.map(c => c.id));
    
    // Test counting a specific one
    const bugsRef = db.collection('bugReports');
    const snapshot = await bugsRef.limit(1).get();
    console.log('Bugs exist:', !snapshot.empty);
    
  } catch (error) {
    console.error('Admin Error:', error);
  }
}

test();
