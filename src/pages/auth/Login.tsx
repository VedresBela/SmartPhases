import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../../firebase/firebase';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, setPersistence, browserLocalPersistence, browserSessionPersistence } from 'firebase/auth';
import { doc, updateDoc, serverTimestamp, collection, addDoc, getDoc, setDoc } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import { Loader2, Sparkles, Mail, Lock, LogIn } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import axios from 'axios';

import { useTheme } from 'next-themes';
import { Logo } from '../../components/Logo';
import { useAuth } from '../../hooks/useAuth';
import { Footer } from '../../components/Footer';

import { handleFirestoreError, OperationType } from '../../utils/firestoreErrorHandler';

export default function Login() {
  const { theme } = useTheme();
  const { user, loading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  // ... rest of state
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [showIframeWarning, setShowIframeWarning] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // If loading takes too long, it might be due to iframe/cookies
    let timer: NodeJS.Timeout;
    if (isGoogleLoading) {
      timer = setTimeout(() => {
        setShowIframeWarning(true);
      }, 8000);
    }
    return () => clearTimeout(timer);
  }, [isGoogleLoading]);

  const isInIframe = window.self !== window.top;

  useEffect(() => {
    if (user && !authLoading) {
      const isAdminEmail = user.email === 'hello@smartphases.hu';
      if (!user.emailVerified && !isAdminEmail) {
        // Just log out if not verified to avoid redirect loops
        // But only do it if they aren't on some specific flow (like just registered)
        // We add a small delay to allow toasts to show up if they just tried logging in
        toast.error('Email címed még nincs megerősítve.');
        setTimeout(() => auth.signOut(), 1500);
        return;
      }
      if (isAdminEmail) {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [user, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      try {
        await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
      } catch (pError) {
        console.warn("Persistence could not be set:", pError);
        // Continue anyway
      }

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      if (!user.emailVerified) {
        toast.error('Kérlek erősítsd meg az email címedet a belépéshez. Ellenőrizd a postafiókodat.');
        await auth.signOut();
        setLoading(false);
        return;
      }

      // Update last login
      const userRef = doc(db, 'users', user.uid);
      let userSnap;
      try {
        userSnap = await getDoc(userRef);
      } catch (fError: any) {
        const isQuotaError = fError.message?.includes('Quota') || fError.code === 'resource-exhausted';
        if (!isQuotaError) throw fError;

        console.warn("Firestore quota hit during email login, checking cache...");
        const cachedProfile = localStorage.getItem('user_profile_cache');
        if (cachedProfile) {
          const profile = JSON.parse(cachedProfile);
          if (profile.uid === user.uid) {
            toast.success('Sikeres belépés (gyorsítótárból)!');
            navigate('/dashboard');
            return;
          }
        }
        throw fError;
      }

      if (userSnap && userSnap.exists()) {
        try {
          await updateDoc(userRef, {
            lastLogin: serverTimestamp()
          });
          
          // Log login event
          await addDoc(collection(db, 'auditLogs'), {
            action: 'login',
            uid: user.uid,
            email: user.email || '',
            timestamp: serverTimestamp()
          });
        } catch (wError) {
          console.warn("Failed to update last login due to quota, but letting user in.");
        }
      } else {
        // User hasn't registered yet or doc is missing
        // For security, we redirect to register to choose a package
        await auth.signOut();
        toast.error('Fiókod még nincs inicializálva. Kérlek regisztrálj és válassz csomagot!');
        navigate('/register');
        return;
      }

      toast.success('Sikeres belépés!');
      // Redirection will be handled by useEffect
    } catch (error: any) {
      if (error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.WRITE, 'users');
      }

      const isQuotaError = error.message?.includes('Quota') || error.code === 'resource-exhausted';
      if (isQuotaError) {
        toast.error('Sajnos a napi adatforgalmi keretünk elfogyott. Kérlek próbáld újra pár óra múlva!');
        return;
      }
      
      console.error("Login error:", error);
      
      const isInvalidCredential = error.code === 'auth/invalid-credential' || error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password';
      
      if (isInvalidCredential) {
        toast.error('Érvénytelen bejelentkezési adatok. Ellenőrizd az email címet és a jelszót, vagy győződj meg róla, hogy már regisztráltál!', { duration: 6000 });
      } else if (error.code === 'auth/too-many-requests') {
        toast.error('Túl sok hibás próbálkozás. Kérlek várj pár percet mielőtt újra megpróbálod!');
      } else if (error.code === 'auth/invalid-email') {
        toast.error('Érvénytelen email formátum.');
      } else if (error.code === 'auth/api-key-not-valid') {
        toast.error('Rendszerhiba: Az API kulcs érvénytelen vagy korlátozott ehhez a domainhez. Kérjük vedd fel a kapcsolatot a fejlesztőkkel!');
      } else {
        toast.error(`Hiba történt a belépés során: ${error.message || 'Ismeretlen hiba'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userRef = doc(db, 'users', user.uid);
      let userSnap;
      let isQuotaError = false;

      try {
        userSnap = await getDoc(userRef);
      } catch (fError: any) {
        isQuotaError = fError.message?.includes('Quota') || fError.code === 'resource-exhausted';
        if (!isQuotaError) throw fError;
        
        console.warn("Firestore quota hit during Google login, checking cache...");
        const cachedProfile = localStorage.getItem('user_profile_cache');
        if (cachedProfile) {
          const profile = JSON.parse(cachedProfile);
          if (profile.uid === user.uid) {
            toast.success('Sikeres belépés (gyorsítótárból)!');
            navigate('/dashboard');
            return;
          }
        }
        throw fError; // Re-throw if no cache
      }

      if (userSnap && userSnap.exists()) {
        const existingData = userSnap.data();
        // Update last login and ensure basic fields exist (only non-protected ones)
        try {
          const updateData: any = {
            lastLogin: serverTimestamp(),
          };
          
          if (!existingData.name && user.displayName) {
            updateData.name = user.displayName;
          }

          await updateDoc(userRef, updateData);

          // Log login event
          await addDoc(collection(db, 'auditLogs'), {
            action: 'google_login',
            uid: user.uid,
            email: user.email || '',
            timestamp: serverTimestamp()
          });
        } catch (wError) {
          console.warn("Failed to update login info due to quota or permissions, but user is authenticated.");
        }

        toast.success('Sikeres belépés Google fiókkal!');
        // Redirection will be handled by useEffect
      } else {
        // User hasn't registered yet - sign them out and tell them to register
        await auth.signOut();
        toast.error('Még nem regisztráltál ezzel a Google fiókkal. Kérlek regisztrálj előbb a csomagválasztáshoz!', { duration: 6000 });
        navigate('/register');
      }
    } catch (error: any) {
      if (error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.WRITE, 'users');
      }
      
      const isQuotaError = error.message?.includes('Quota') || error.code === 'resource-exhausted';
      if (isQuotaError) {
        toast.error('Sajnos a napi adatforgalmi keretünk elfogyott. Kérlek próbáld újra pár óra múlva, vagy vedd fel velünk a kapcsolatot!');
        return;
      }

      console.error("Google login error:", error);
      
      if (error.code === 'auth/popup-closed-by-user') {
        // User closed the popup, no need to show an error toast
      } else if (error.code === 'auth/popup-blocked') {
        toast.error('A böngésző blokkolta a felugró ablakot. Kérlek engedélyezd a pop-upokat!');
      } else if (error.code === 'auth/invalid-credential') {
        toast.error('Bejelentkezési hiba (érvénytelen hitelesítő adatok). Kérlek próbáld újra vagy lépj be email címmel!');
      } else if (error.code === 'auth/unauthorized-domain') {
        toast.error('Ez a domain nincs engedélyezve a Firebase-ben. (auth/unauthorized-domain)');
      } else if (error.code === 'auth/network-request-failed') {
        toast.error('Hálózati hiba. Kérlek ellenőrizd az internetkapcsolatod, vagy kapcsold ki a reklámblokkolót (AdBlock, Brave Shields)!', { duration: 6000 });
      } else if (error.code === 'auth/internal-error' || (error.message && (error.message.includes('Cross-Origin') || error.message.includes('third-party cookies')))) {
        toast.error('Belépési hiba (Iframe vagy blokkolt sütik). Kérlek nyisd meg az alkalmazást új lapon (jobb felső sarok)!', { duration: 8000 });
        setShowIframeWarning(true);
      } else {
        toast.error(`Hiba a Google bejelentkezésnél: ${error.message || 'Ismeretlen hiba'}`);
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md mx-auto">
        <div className="flex justify-center">
          <Link to="/">
            <Logo className="h-16 w-auto object-contain" />
          </Link>
        </div>
        <h2 className="mt-6 text-center text-3xl font-black tracking-tight text-foreground">
          Üdvözlünk újra!
        </h2>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Nincs még fiókod?{' '}
          <Link to="/register" className="font-bold text-primary hover:text-primary/90 transition-colors">
            Regisztrálj most
          </Link>
        </p>
      </div>

      <div className="mt-8 w-full max-w-md mx-auto">
        <div className="bg-card py-8 px-4 shadow-xl shadow-[#0F2E48]/5 sm:rounded-[32px] sm:px-10 border border-border">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <Label htmlFor="email">Email cím</Label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                </div>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 rounded-xl bg-muted border-transparent focus:bg-background focus:border-primary focus:ring-primary"
                  placeholder="janos@pelda.hu"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password">Jelszó</Label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-muted-foreground" />
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 rounded-xl bg-muted border-transparent focus:bg-background focus:border-primary focus:ring-primary"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 text-primary focus:ring-primary border-border rounded bg-muted"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-foreground">
                  Emlékezz rám
                </label>
              </div>

              <div className="text-sm">
                <Link to="/forgot-password" className="font-bold text-primary hover:text-primary/90 transition-colors">
                  Elfelejtett jelszó?
                </Link>
              </div>
            </div>

            <div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl py-6 text-base font-bold shadow-lg shadow-primary/20 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><LogIn className="w-5 h-5" /> Belépés</>}
              </Button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-card text-muted-foreground">Vagy folytasd ezzel</span>
              </div>
            </div>

            <div className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handleGoogleLogin}
                disabled={loading || isGoogleLoading}
                className="w-full rounded-xl py-6 text-base font-bold border-border text-foreground bg-background hover:bg-muted flex items-center justify-center gap-2"
              >
                {isGoogleLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <svg className="h-5 w-5" aria-hidden="true" viewBox="0 0 24 24">
                    <path
                      d="M12.0003 4.75C13.7703 4.75 15.3553 5.36002 16.6053 6.54998L20.0303 3.125C17.9502 1.19 15.2353 0 12.0003 0C7.31028 0 3.25527 2.69 1.28027 6.60998L5.27028 9.70498C6.21525 6.86002 8.87028 4.75 12.0003 4.75Z"
                      fill="#EA4335"
                    />
                    <path
                      d="M23.49 12.275C23.49 11.49 23.415 10.73 23.3 10H12V14.51H18.47C18.18 15.99 17.34 17.25 16.08 18.1L19.945 21.1C22.2 19.01 23.49 15.92 23.49 12.275Z"
                      fill="#4285F4"
                    />
                    <path
                      d="M5.26498 14.2949C5.02498 13.5699 4.88501 12.7999 4.88501 11.9999C4.88501 11.1999 5.01998 10.4299 5.26498 9.7049L1.275 6.60986C0.46 8.22986 0 10.0599 0 11.9999C0 13.9399 0.46 15.7699 1.28 17.3899L5.26498 14.2949Z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12.0004 24.0001C15.2404 24.0001 17.9654 22.935 19.9454 21.095L16.0804 18.095C15.0054 18.82 13.6204 19.245 12.0004 19.245C8.8704 19.245 6.21537 17.135 5.2654 14.29L1.27539 17.385C3.25539 21.31 7.3104 24.0001 12.0004 24.0001Z"
                      fill="#34A853"
                    />
                  </svg>
                )}
                Google
              </Button>
            </div>
            {showIframeWarning && isInIframe && (
              <div className="mt-4 p-4 rounded-2xl bg-primary/10 border border-primary/20 text-xs text-center space-y-2 animate-in fade-in slide-in-from-top-2">
                <p className="font-bold text-primary">A belépés elakadt?</p>
                <p className="text-muted-foreground">Úgy tűnik, a böngésződ blokkolja a felugró ablakot vagy a sütiket az iframe-ben.</p>
                <p className="font-medium">Kérlek nyisd meg az alkalmazást egy új lapon a folytatáshoz!</p>
                <div className="pt-1">
                  <a 
                    href={window.location.href} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-lg font-bold hover:bg-primary/90 transition-all"
                  >
                    Megnyitás új lapon
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
      <Footer />
    </div>
  );
}
