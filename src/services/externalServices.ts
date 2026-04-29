import { Platform, StyleProfile } from '../types';
import { auth } from '../firebase/firebase';

export const ExternalServices = {
  // Pathfix hitelesítés indítása
  connectPlatform: async (platform: Platform) => {
    console.log(`Pathfix: Connecting to ${platform}...`);
    // Itt hívnánk meg a Pathfix SDK-t: window.pathfix.open(platform);
    return true;
  },

  // Kredit ellenőrzés és levonás
  syncCredits: async (userId: string) => {
    return 90; 
  },

  // Kutatás végzése
  performResearch: async (prompt: string) => {
    try {
      const user = auth.currentUser;
      if (!user) {
        return { success: false, error: 'Be kell jelentkezned a funkció használatához.' };
      }

      const idToken = await user.getIdToken();
      const response = await fetch('/api/research', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`
        },
        body: JSON.stringify({ prompt }),
      });
      
      if (!response.ok) {
        throw new Error('Research failed');
      }
      
      return await response.json();
    } catch (error) {
      console.error('ExternalServices.performResearch error:', error);
      return { success: false, error: 'Kutatási szolgáltatás nem elérhető.' };
    }
  }
};
