import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../firebase/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { UserProfile } from '../types';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  isBugAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, profile: null, loading: true, isAdmin: false, isBugAdmin: false });

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = user?.email === 'hello@smartphases.hu' || user?.email === 'hello@archphases.hu' || (profile?.isAdmin === true);
  const isBugAdmin = user?.email === 'hello@smartphases.hu' || user?.email === 'hello@archphases.hu';

  useEffect(() => {
    // Load profile from local storage as initial cache
    const cachedProfile = localStorage.getItem('user_profile_cache');
    if (cachedProfile) {
      try {
        setProfile(JSON.parse(cachedProfile));
      } catch (e) {
        console.warn('Failed to parse cached profile');
      }
    }

    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        // Fetch profile data in real-time
        unsubscribeProfile = onSnapshot(
          doc(db, 'users', currentUser.uid),
          (snapshot) => {
             if (snapshot.exists()) {
               const profileData = { uid: currentUser.uid, ...snapshot.data() } as UserProfile;
               setProfile(profileData);
               localStorage.setItem('user_profile_cache', JSON.stringify(profileData));
             } else {
               setProfile(null);
             }
             setLoading(false);
          },
          (error) => {
            const errorMessage = error instanceof Error ? error.message : String(error);
            const isQuotaError = errorMessage.includes('Quota exceeded') || errorMessage.includes('Quota limit exceeded');
            
            if (isQuotaError) {
              console.warn("User profile listener hit quota limit, using cache.");
              // Profile is already set from cache in the outer useEffect if available
            } else {
              handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
            }
            setLoading(false);
          }
        );
      } else {
        if (unsubscribeProfile) {
          unsubscribeProfile();
          unsubscribeProfile = null;
        }
        setProfile(null);
        localStorage.removeItem('user_profile_cache');
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdmin, isBugAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
