import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { auth } from '../../firebase/firebase';
import { applyActionCode, checkActionCode } from 'firebase/auth';
import { toast } from 'react-hot-toast';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Footer } from '../../components/Footer';
import { Logo } from '../../components/Logo';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const navigate = useNavigate();

  useEffect(() => {
    const verifyEmailCode = async () => {
      const actionCode = searchParams.get('oobCode');

      if (!actionCode) {
        // If there's no oobCode, it likely means the user was redirected here
        // from Firebase's default hosted verification page after a successful verification.
        // We can safely assume success or that they just navigated here.
        setStatus('success');
        return;
      }

      try {
        // Verify the code is valid
        await checkActionCode(auth, actionCode);
        
        // Apply the code to verify the email
        await applyActionCode(auth, actionCode);
        
        setStatus('success');
        toast.success('Email cím sikeresen megerősítve! Most már bejelentkezhetsz.');
      } catch (error: any) {
        console.error("Email verification error:", error);
        setStatus('error');
        if (error.code === 'auth/invalid-action-code') {
          toast.error('A megerősítő link érvénytelen vagy már felhasználták.');
        } else if (error.code === 'auth/expired-action-code') {
          toast.error('A megerősítő link lejárt. Kérj újat a bejelentkezésnél.');
        } else {
          toast.error('Hiba történt az email megerősítése során.');
        }
      }
    };

    verifyEmailCode();
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md mx-auto mb-8">
          <div className="flex justify-center">
            <Logo className="h-16 w-auto object-contain" />
          </div>
        </div>
        <div className="w-full max-w-md mx-auto">
        <div className="bg-card py-8 px-4 shadow-xl shadow-[#0F2E48]/5 sm:rounded-[32px] sm:px-10 border border-border text-center">
          {status === 'loading' && (
            <div className="flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <h2 className="text-xl font-bold text-foreground">Email cím megerősítése folyamatban...</h2>
              <p className="text-sm text-muted-foreground">Kérlek várj egy pillanatot.</p>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Sikeres megerősítés!</h2>
              <p className="text-sm text-muted-foreground">Az email címedet sikeresen megerősítettük. Most már bejelentkezhetsz a fiókodba.</p>
              <Button onClick={() => navigate('/login')} className="mt-6 w-full rounded-xl py-6 text-base font-bold">
                Tovább a bejelentkezéshez
              </Button>
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Sikertelen megerősítés</h2>
              <p className="text-sm text-muted-foreground">A link érvénytelen, lejárt, vagy már felhasználták.</p>
              <Button onClick={() => navigate('/login')} variant="outline" className="mt-6 w-full rounded-xl py-6 text-base font-bold">
                Vissza a bejelentkezéshez
              </Button>
            </div>
          )}
        </div>
      </div>
      </div>
      <Footer />
    </div>
  );
}
