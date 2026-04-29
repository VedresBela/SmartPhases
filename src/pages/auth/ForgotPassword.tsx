import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { auth } from '../../firebase/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';
import { toast } from 'react-hot-toast';
import { Loader2, Sparkles, Mail, ArrowLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Footer } from '../../components/Footer';
import { Logo } from '../../components/Logo';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);

    try {
      const actionCodeSettings = {
        url: `${window.location.origin}/login`,
        handleCodeInApp: true,
      };
      await sendPasswordResetEmail(auth, email, actionCodeSettings);
      setIsSent(true);
      toast.success('Ideiglenes egyedi linket küldtünk az email címedre (érvényes 1 óra). Kövesd a linket új jelszó beállításához.', { duration: 6000 });
      
      // Redirect after 5 seconds
      setTimeout(() => {
        window.location.href = '/login';
      }, 5000);
    } catch (error: any) {
      console.error("Password reset error:", error);
      // Security: Don't reveal if email exists or not
      setIsSent(true); 
      toast.success('Ideiglenes egyedi linket küldtünk az email címedre (érvényes 1 óra). Kövesd a linket új jelszó beállításához.', { duration: 6000 });
      
      setTimeout(() => {
        window.location.href = '/login';
      }, 5000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-md mx-auto">
          <div className="flex justify-center">
            <Logo className="h-16 w-auto object-contain" />
          </div>
        <h2 className="mt-6 text-center text-3xl font-black tracking-tight text-foreground">
          Elfelejtett jelszó
        </h2>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Add meg az email címedet, és küldünk egy linket a jelszavad visszaállításához.
        </p>
      </div>

      <div className="mt-8 w-full max-w-md mx-auto">
        <div className="bg-card py-8 px-4 shadow-xl shadow-[#0F2E48]/5 sm:rounded-[32px] sm:px-10 border border-border">
          {!isSent ? (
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
                <Button
                  type="submit"
                  disabled={loading || !email}
                  className="w-full rounded-xl py-6 text-base font-bold shadow-lg shadow-primary/20"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Visszaállító link küldése'}
                </Button>
              </div>
            </form>
          ) : (
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto">
                <Mail className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-xl font-bold text-foreground">Email elküldve!</h3>
              <p className="text-sm text-muted-foreground">
                Ha létezik fiók ezzel az email címmel, hamarosan megkapod a visszaállító linket.
              </p>
              <p className="text-xs text-muted-foreground/50">Átirányítás a bejelentkezéshez...</p>
            </div>
          )}

          <div className="mt-6 text-center">
            <Link to="/login" className="font-bold text-primary hover:text-primary/90 transition-colors inline-flex items-center gap-2 text-sm">
              <ArrowLeft className="w-4 h-4" /> Vissza a bejelentkezéshez
            </Link>
          </div>
        </div>
      </div>
      </div>
      <Footer />
    </div>
  );
}
