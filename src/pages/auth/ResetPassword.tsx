import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { auth } from '../../firebase/firebase';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { toast } from 'react-hot-toast';
import { Loader2, Lock, CheckCircle, XCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Footer } from '../../components/Footer';
import { Logo } from '../../components/Logo';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'verifying' | 'valid' | 'invalid' | 'success'>('verifying');
  const [email, setEmail] = useState<string | null>(null);
  const navigate = useNavigate();

  const actionCode = searchParams.get('oobCode');

  useEffect(() => {
    const verifyCode = async () => {
      if (!actionCode) {
        setStatus('invalid');
        toast.error('Érvénytelen vagy hiányzó visszaállító kód.');
        return;
      }

      try {
        const emailFromCode = await verifyPasswordResetCode(auth, actionCode);
        setEmail(emailFromCode);
        setStatus('valid');
      } catch (error: any) {
        console.error("Password reset code verification error:", error);
        setStatus('invalid');
        if (error.code === 'auth/invalid-action-code') {
          toast.error('A visszaállító link érvénytelen vagy már felhasználták.');
        } else if (error.code === 'auth/expired-action-code') {
          toast.error('A visszaállító link lejárt. Kérj újat az elfelejtett jelszó oldalon.');
        } else {
          toast.error('Hiba történt a kód ellenőrzése során.');
        }
      }
    };

    verifyCode();
  }, [actionCode]);

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewPassword(e.target.value);
  };

  const isPasswordValid = newPassword.length >= 8 && /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword) && /[0-9]/.test(newPassword);

  const rulesMet = [
    newPassword.length >= 8,
    /[a-z]/.test(newPassword),
    /[A-Z]/.test(newPassword),
    /[0-9]/.test(newPassword)
  ].filter(Boolean).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error('A megadott jelszavak nem egyeznek.');
      return;
    }

    if (!isPasswordValid) {
      toast.error('A jelszó nem felel meg a követelményeknek (min. 8 karakter, kis/nagybetű, szám).');
      return;
    }

    if (!actionCode) return;

    setLoading(true);
    try {
      await confirmPasswordReset(auth, actionCode, newPassword);
      setStatus('success');
      toast.success('Jelszó sikeresen megváltoztatva! Most már bejelentkezhetsz az új jelszavaddal.');
      
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error: any) {
      console.error("Password reset confirmation error:", error);
      toast.error('Hiba történt a jelszó visszaállítása során. Kérlek próbáld újra.');
    } finally {
      setLoading(false);
    }
  };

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
          
          {status === 'verifying' && (
            <div className="flex flex-col items-center justify-center space-y-4">
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <h2 className="text-xl font-bold text-foreground">Link ellenőrzése...</h2>
            </div>
          )}

          {status === 'invalid' && (
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center">
                <XCircle className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Érvénytelen link</h2>
              <p className="text-sm text-muted-foreground">A jelszó-visszaállító link érvénytelen, lejárt, vagy már felhasználták.</p>
              <Button onClick={() => navigate('/forgot-password')} variant="outline" className="mt-6 w-full rounded-xl py-6 text-base font-bold">
                Új link kérése
              </Button>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Sikeres visszaállítás!</h2>
              <p className="text-sm text-muted-foreground">A jelszavadat sikeresen megváltoztattuk. Átirányítás a bejelentkezéshez...</p>
            </div>
          )}

          {status === 'valid' && (
            <form className="space-y-6 text-left" onSubmit={handleSubmit}>
              <div className="text-center mb-6">
                <h2 className="text-2xl font-bold text-foreground">Új jelszó beállítása</h2>
                <p className="text-sm text-muted-foreground mt-2">
                  Állíts be egy új jelszó a(z) <span className="font-semibold text-foreground">{email}</span> fiókhoz.
                </p>
              </div>

              <div>
                <Label htmlFor="newPassword">Új jelszó <span className="text-destructive">*</span></Label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <Input
                    id="newPassword"
                    name="newPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={newPassword}
                    onChange={handlePasswordChange}
                    className="pl-10 rounded-xl bg-muted border-transparent focus:bg-background focus:border-primary focus:ring-primary"
                    placeholder="••••••••"
                  />
                </div>
                {/* Password Strength Indicator */}
                {newPassword && (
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
                <Label htmlFor="confirmPassword">Új jelszó újra <span className="text-destructive">*</span></Label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="pl-10 rounded-xl bg-muted border-transparent focus:bg-background focus:border-primary focus:ring-primary"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <Button
                  type="submit"
                  disabled={loading || !isPasswordValid || newPassword !== confirmPassword}
                  className="w-full rounded-xl py-6 text-base font-bold shadow-lg shadow-primary/20"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Jelszó mentése'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
      </div>
      <Footer />
    </div>
  );
}
