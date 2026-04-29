import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { auth, db } from '../../firebase/firebase';
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getDoc, addDoc, collection } from 'firebase/firestore';
import DOMPurify from 'dompurify';
import { toast } from 'react-hot-toast';
import { Loader2, Sparkles, ShieldCheck, Mail, Lock, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import axios from 'axios';

import { useTheme } from 'next-themes';
import { Logo } from '../../components/Logo';
import { Footer } from '../../components/Footer';

import { handleFirestoreError, OperationType } from '../../utils/firestoreErrorHandler';

export default function Register() {
  const { theme } = useTheme();
  const { user, loading: authLoading } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [company, setCompany] = useState('');
  const [selectedPackageId, setSelectedPackageId] = useState('trial');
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
      if (user.email === 'hello@smartphases.hu') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [user, authLoading, navigate]);

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
  };

  const packages = [
    { id: 'trial', name: 'Próba Csomag', credits: 50, price: 'Ingyenes' },
    { id: 'starter', name: 'Starter Plus', credits: 250, price: '19 990 Ft' },
    { id: 'business', name: 'Business', credits: 500, price: '39 990 Ft' },
    { id: 'enterprise', name: 'Enterprise Pro', credits: 1000, price: '69 990 Ft' },
  ];

  const selectedPackage = packages.find(p => p.id === selectedPackageId) || packages[0];

  const isPasswordValid = password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /[0-9]/.test(password);

  const rulesMet = [
    password.length >= 8,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /[0-9]/.test(password)
  ].filter(Boolean).length;

  const handleGoogleRegister = async () => {
    setIsGoogleLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      const userRef = doc(db, 'users', user.uid);
      let userSnap;
      try {
        userSnap = await getDoc(userRef);
      } catch (fError: any) {
        const isQuotaError = fError.message?.includes('Quota') || fError.code === 'resource-exhausted';
        if (isQuotaError) {
          toast.error('A regisztráció jelenleg szünetel a napi adatforgalmi korlát miatt. Kérlek próbáld újra pár óra múlva!');
          await auth.signOut();
          return;
        }
        throw fError;
      }

      if (userSnap.exists()) {
        toast.success('Már van fiókod, beléptettünk!');
        if (user.email === 'hello@smartphases.hu') {
          navigate('/admin');
        } else {
          navigate('/dashboard');
        }
        return;
      }

      // Create new user with selected package credits directly in Firestore
      try {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          name: user.displayName || 'Google Felhasználó',
          company: '',
          credits: selectedPackage.credits,
          role: "user",
          status: "active",
          createdAt: serverTimestamp(),
          lastLogin: serverTimestamp(),
          initialized: true,
          packageId: selectedPackageId
        });
        
        const historyRef = doc(collection(userRef, "creditHistory"));
        await setDoc(historyRef, {
          type: "purchase",
          amount: selectedPackage.credits,
          description: `Üdvözlő csomag: ${selectedPackageId}`,
          timestamp: serverTimestamp(),
          status: "completed"
        });
      } catch (wError: any) {
        const isQuotaError = wError.message?.includes('Quota') || wError.code === 'resource-exhausted';
        if (isQuotaError) {
           toast.error('Sajnos a regisztráció az utolsó lépésben elakadt a szerver túlterheltsége (kvóta) miatt. Kérlek próbáld újra később!');
           return;
        }
        throw wError;
      }

      await auth.signOut();
      toast.success(`Sikeres regisztráció Google fiókkal! A(z) ${selectedPackage.name} csomag aktiválva.`);
      navigate('/login');
    } catch (error: any) {
      if (error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.WRITE, 'users');
      }
      
      console.error("Google registration error:", error);
      
      if (error.code === 'auth/popup-closed-by-user') {
        // User closed the popup, no need to show an error toast
      } else if (error.code === 'auth/popup-blocked') {
        toast.error('A böngésző blokkolta a felugró ablakot. Kérlek engedélyezd a pop-upokat!');
      } else if (error.code === 'auth/invalid-credential') {
        toast.error('Regisztrációs hiba (érvénytelen hitelesítő adatok). Kérlek próbáld újra vagy regisztrálj email címmel!');
      } else if (error.code === 'auth/unauthorized-domain') {
        toast.error('Ez a domain nincs engedélyezve a Firebase-ben. (auth/unauthorized-domain)');
      } else if (error.code === 'auth/network-request-failed') {
        toast.error('Hálózati hiba. Kérlek ellenőrizd az internetkapcsolatod, vagy kapcsold ki a reklámblokkolót (AdBlock, Brave Shields)!', { duration: 6000 });
      } else if (error.code === 'auth/internal-error' || (error.message && (error.message.includes('Cross-Origin') || error.message.includes('third-party cookies')))) {
        toast.error('Regisztrációs hiba (Iframe vagy blokkolt sütik). Kérlek nyisd meg az alkalmazást új lapon (jobb felső sarok)!', { duration: 8000 });
        setShowIframeWarning(true);
      } else {
        toast.error(`Hiba a Google regisztráció során: ${error.message || 'Ismeretlen hiba'}`);
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Honeypot check (invisible field)
    const honeypot = (document.getElementById('website_url') as HTMLInputElement)?.value;
    if (honeypot) {
      console.warn("Bot detected");
      return; // Silently fail
    }

    if (!isPasswordValid) {
      toast.error('A jelszó nem felel meg a követelményeknek (min. 8 karakter, kis/nagybetű, szám).');
      return;
    }

    setLoading(true);
    try {
      // Sanitize inputs
      const cleanName = DOMPurify.sanitize(name);
      const cleanCompany = DOMPurify.sanitize(company);

      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: cleanName });

      // Create user document in Firestore directly
      try {
        const userRef = doc(db, 'users', user.uid);
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          name: cleanName,
          company: cleanCompany,
          credits: selectedPackage.credits,
          role: "user",
          status: "active",
          createdAt: serverTimestamp(),
          lastLogin: serverTimestamp(),
          initialized: true,
          packageId: selectedPackageId
        });
        
        const historyRef = doc(collection(userRef, "creditHistory"));
        await setDoc(historyRef, {
          type: "purchase",
          amount: selectedPackage.credits,
          description: `Üdvözlő csomag: ${selectedPackageId}`,
          timestamp: serverTimestamp(),
          status: "completed"
        });
      } catch (fError: any) {
        const isQuotaError = fError.message?.includes('Quota') || fError.code === 'resource-exhausted';
        if (isQuotaError) {
          toast.error('Sajnos a regisztráció az utolsó lépésben elakadt a szerver kvótakorlátja miatt. Kérlek próbáld újra pár óra múlva!');
          await auth.signOut();
          return;
        }
        throw fError;
      }

      // Send verification email
      const actionCodeSettings = {
        url: `${window.location.origin}/verify-email`,
        handleCodeInApp: true,
      };
      await sendEmailVerification(user, actionCodeSettings);

      toast.success('Sikeres regisztráció! Megerősítő email elküldve. Kérlek ellenőrizd a postafiókod (a spam mappát is).', { duration: 6000 });
      
      // Fontos: Kijelentkeztetjük a felhasználót, mert a Firebase automatikusan beléptetné.
      // Így a bejelentkezési oldalon tiszta lappal indulhat a megerősítés után.
      await auth.signOut();
      navigate('/login');
    } catch (error: any) {
      if (error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.WRITE, 'users');
      }
      console.error("Registration error:", error);
      
      const isInvalidCredential = error.code === 'auth/invalid-credential';

      if (error.code === 'auth/email-already-in-use') {
        toast.error('Ez az email cím már regisztrálva van. Kérlek lépj be vagy használj másik címet.');
      } else if (isInvalidCredential) {
        toast.error('Érvénytelen adatok. Ellenőrizd az email formátumot és a jelszó erősségét!');
      } else if (error.code === 'auth/weak-password') {
        toast.error('A megadott jelszó túl gyenge. Tartalmazzon legalább 8 karaktert, kis- és nagybetűt, valamint számot.');
      } else if (error.code === 'auth/invalid-email') {
        toast.error('Érvénytelen email formátum.');
      } else if (error.code === 'auth/api-key-not-valid') {
        toast.error('Rendszerhiba: Az API kulcs érvénytelen vagy korlátozott ehhez a domainhez.');
      } else {
        toast.error(`Hiba történt a regisztráció során: ${error.message || 'Ismeretlen hiba'}`);
      }
    } finally {
      setLoading(false);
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
          Csatlakozz a Stúdióhoz
        </h2>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Már van fiókod?{' '}
          <Link to="/login" className="font-bold text-primary hover:text-primary/90 transition-colors">
            Lépj be itt
          </Link>
        </p>
      </div>

      <div className="mt-8 w-full max-w-md mx-auto">
        <div className="bg-card py-8 px-4 shadow-xl shadow-[#0F2E48]/5 sm:rounded-[32px] sm:px-10 border border-border">
          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Honeypot */}
            <input type="text" id="website_url" name="website_url" className="hidden" tabIndex={-1} autoComplete="off" />

            <div>
              <Label htmlFor="name">Teljes név <span className="text-destructive">*</span></Label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-muted-foreground" />
                </div>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10 rounded-xl bg-muted border-transparent focus:bg-background focus:border-primary focus:ring-primary"
                  placeholder="Kovács János"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email">Email cím <span className="text-destructive">*</span></Label>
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
              <Label htmlFor="password">Jelszó <span className="text-destructive">*</span></Label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-muted-foreground" />
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={handlePasswordChange}
                  className="pl-10 rounded-xl bg-muted border-transparent focus:bg-background focus:border-primary focus:ring-primary"
                  placeholder="••••••••"
                />
              </div>
              {/* Password Strength Indicator */}
              {password && (
                <div className="mt-2 flex gap-1 h-1.5">
                  {[1, 2, 3, 4].map((index) => (
                    <div
                      key={index}
                      className={`flex-1 rounded-full transition-colors ${
                        rulesMet >= index
                          ? rulesMet < 3 ? 'bg-destructive' : rulesMet < 4 ? 'bg-primary' : 'bg-green-500'
                          : 'bg-muted'
                      }`}
                    />
                  ))}
                </div>
              )}
              <p className="mt-1 text-[10px] text-muted-foreground">Min. 8 karakter, tartalmazzon kis/nagybetűt és számot.</p>
            </div>

            <div>
              <Label htmlFor="company">Cég / Ügynökség neve (Opcionális)</Label>
              <div className="mt-1">
                <Input
                  id="company"
                  name="company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="rounded-xl bg-muted border-transparent focus:bg-background focus:border-primary focus:ring-primary"
                  placeholder="SmartPhases Kft."
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label>Válassz csomagot <span className="text-destructive">*</span></Label>
              <div className="grid gap-3">
                {packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    onClick={() => setSelectedPackageId(pkg.id)}
                    className={`relative flex items-center p-4 cursor-pointer rounded-2xl border-2 transition-all duration-200 ${
                      selectedPackageId === pkg.id
                        ? 'border-primary bg-primary/5 shadow-md'
                        : 'border-border bg-muted/50 hover:border-primary/30'
                    }`}
                  >
                    <div className="flex items-center h-5">
                      <input
                        id={pkg.id}
                        name="package"
                        type="radio"
                        checked={selectedPackageId === pkg.id}
                        onChange={() => setSelectedPackageId(pkg.id)}
                        className="h-4 w-4 text-primary border-border focus:ring-primary cursor-pointer"
                      />
                    </div>
                    <div className="ml-3 flex-1 flex justify-between items-center">
                      <div>
                        <p className={`text-sm font-black ${selectedPackageId === pkg.id ? 'text-primary' : 'text-foreground'}`}>
                          {pkg.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {pkg.credits} kredit feltöltve
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-foreground">
                          {pkg.price}
                        </p>
                        {pkg.price !== 'Ingyenes' && (
                          <p className="text-[10px] text-muted-foreground">
                            / havonta
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center">
              <ShieldCheck className="h-4 w-4 text-green-500 mr-2" />
              <span className="text-xs text-muted-foreground">Adataidat biztonságosan, titkosítva tároljuk.</span>
            </div>

            <div>
              <Button
                type="submit"
                disabled={loading || !isPasswordValid}
                className="w-full rounded-xl py-6 text-base font-bold shadow-lg shadow-primary/20"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Regisztráció'}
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
                onClick={handleGoogleRegister}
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
                Google regisztráció
              </Button>
            </div>
            {showIframeWarning && isInIframe && (
              <div className="mt-4 p-4 rounded-2xl bg-primary/10 border border-primary/20 text-xs text-center space-y-2 animate-in fade-in slide-in-from-top-2">
                <p className="font-bold text-primary">A regisztráció elakadt?</p>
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
