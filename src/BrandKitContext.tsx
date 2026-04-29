import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { db, auth } from './firebase/firebase';
import { collection, doc, getDocs, updateDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { BrandKit } from './types';
import { handleFirestoreError, OperationType } from './utils/firestoreErrorHandler';
import { useAuth } from './hooks/useAuth';

interface BrandKitContextType {
  brandKits: BrandKit[];
  activeBrandKitId: string | null;
  tempActiveBrandKitId: string | null;
  setActiveBrandKitId: (id: string) => Promise<void>;
  setTempActiveBrandKitId: (id: string | null) => void;
  deleteBrandKit: (id: string) => Promise<void>;
  activeBrandKit: BrandKit | null;
  loading: boolean;
  refreshBrandKits: () => Promise<void>;
}

const BrandKitContext = createContext<BrandKitContextType | undefined>(undefined);

export const BrandKitProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();
  const [brandKits, setBrandKits] = useState<BrandKit[]>([]);
  const [tempActiveBrandKitId, setTempActiveBrandKitId] = useState<string | null>(null);
  const [localActiveBrandKitId, setLocalActiveBrandKitId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync profile activeBrandKitId to local state
  useEffect(() => {
    if (profile?.activeBrandKitId !== undefined) {
      setLocalActiveBrandKitId(profile.activeBrandKitId);
    }
  }, [profile?.activeBrandKitId]);

  const activeBrandKitId = localActiveBrandKitId !== null ? localActiveBrandKitId : (profile?.activeBrandKitId || null);

  useEffect(() => {
    if (!user) {
      setBrandKits([]);
      localStorage.removeItem('brand_kits_cache');
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = collection(db, 'users', user.uid, 'brandKits');
    
    // Use onSnapshot for real-time updates
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const kits = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BrandKit));
      setBrandKits(kits);
      localStorage.setItem('brand_kits_cache', JSON.stringify(kits));
      setLoading(false);
    }, (error) => {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const isQuotaError = errorMessage.includes('Quota exceeded') || errorMessage.includes('Quota limit exceeded');
      
      if (isQuotaError) {
        console.warn("Brand kits listener hit quota limit, using cache.");
      } else {
        console.error("Error listening to brand kits:", error);
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}/brandKits`);
      }
      
      // Fallback to cache if listener fails
      const cachedKits = localStorage.getItem('brand_kits_cache');
      if (cachedKits) {
        try {
          setBrandKits(JSON.parse(cachedKits));
        } catch (e) {
          console.warn('Failed to parse cached brand kits');
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const setActiveBrandKitId = async (id: string) => {
    if (user) {
      try {
        setLocalActiveBrandKitId(id || null); // Optimistic UI update
        await updateDoc(doc(db, 'users', user.uid), {
          activeBrandKitId: id || null
        });
      } catch (error) {
        setLocalActiveBrandKitId(profile?.activeBrandKitId || null); // Revert on fail
        handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
      }
    }
  };

  const refreshBrandKits = async () => {
    if (!user) return;
    try {
      const q = collection(db, 'users', user.uid, 'brandKits');
      const snapshot = await getDocs(q);
      const kits = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as BrandKit));
      setBrandKits(kits);
    } catch (error) {
      console.error("Error refreshing brand kits:", error);
    }
  };

  const deleteBrandKit = async (id: string) => {
    if (user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'brandKits', id));
        if (activeBrandKitId === id) {
          await setActiveBrandKitId('');
        }
        await refreshBrandKits(); // Refresh after deletion
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}/brandKits/${id}`);
      }
    }
  };

  const activeBrandKit = brandKits.find(k => k.id === (tempActiveBrandKitId || activeBrandKitId)) || null;

  return (
    <BrandKitContext.Provider value={{ 
      brandKits, 
      activeBrandKitId, 
      tempActiveBrandKitId,
      setActiveBrandKitId, 
      setTempActiveBrandKitId,
      deleteBrandKit, 
      activeBrandKit, 
      loading,
      refreshBrandKits
    }}>
      {children}
    </BrandKitContext.Provider>
  );
};

export const useBrandKits = () => {
  const context = useContext(BrandKitContext);
  if (context === undefined) {
    throw new Error('useBrandKits must be used within a BrandKitProvider');
  }
  return context;
};
