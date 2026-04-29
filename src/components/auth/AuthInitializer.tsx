import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { auth, db } from '../../firebase/firebase';
import { doc, getDoc, setDoc, serverTimestamp, collection } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';

export const AuthInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, loading } = useAuth();
  const [initializing, setInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ensureProfile = async () => {
      if (user && !profile && !loading && !initializing) {
        setInitializing(true);
        try {
          console.log("Profile missing for logged in user, initializing...");
          
          const userRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userRef);
          
          if (!userDoc.exists()) {
             await setDoc(userRef, {
                uid: user.uid,
                email: user.email,
                name: user.displayName || 'Felhasználó',
                company: '',
                credits: 50,
                role: "user",
                status: "active",
                createdAt: serverTimestamp(),
                lastLogin: serverTimestamp(),
                initialized: true,
                packageId: 'trial'
             });
             
             const historyRef = doc(collection(userRef, "creditHistory"));
             await setDoc(historyRef, {
                type: "purchase",
                amount: 50,
                description: "Üdvözlő csomag: trial",
                timestamp: serverTimestamp(),
                status: "completed"
             });
          }

          console.log("Profile initialized successfully");
        } catch (err: any) {
          console.error("Failed to initialize user profile:", err);
          setError("Nem sikerült a profil inicializálása. Kérlek próbáld meg később vagy lépj be újra.");
        } finally {
          setInitializing(false);
        }
      }
    };

    ensureProfile();
  }, [user, profile, loading, initializing]);

  if (initializing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin mb-4" />
        <h2 className="text-xl font-bold text-foreground">Profil inicializálása...</h2>
        <p className="text-muted-foreground">Kérlek várj egy pillanatot.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center">
        <div className="bg-destructive/10 p-6 rounded-2xl border border-destructive/20 max-w-md">
          <h2 className="text-xl font-bold text-destructive mb-2">Hiba történt</h2>
          <p className="text-foreground mb-4">{error}</p>
          <button 
            onClick={() => auth.signOut()}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-xl font-bold"
          >
            Kijelentkezés
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
