import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { useAuth } from '../../hooks/useAuth';
import { auth, db } from '../../firebase/firebase';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, collection, query, orderBy, getDocs, limit } from 'firebase/firestore';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2, User, Lock, Shield, Settings, LogOut, ChevronLeft, ShieldCheck, Smartphone, Monitor, Globe, Upload, Image as ImageIcon, Camera, Trash2, PauseCircle, X, PenTool, Key, AlertTriangle, Sparkles, History } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useNavigate, useLocation } from 'react-router-dom';
import { Logo } from '../../components/Logo';
import { CreateProfileWizard } from '../../components/CreateProfileWizard';
import { StyleProfileDetailsPopup } from '../../components/StyleProfileDetailsPopup';
import { StyleProfileDisplay } from '../../components/StyleProfileDisplay';
import { StyleProfileChart } from '../../components/StyleProfileChart';
import { Platform } from '../../types';
import { PricingCard } from '../../components/PricingCard';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

const Modal = ({ isOpen, onClose, title, children, icon }: ModalProps) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 pointer-events-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-background/60 backdrop-blur-md pointer-events-auto"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 0 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 0 }}
            className="relative w-full max-w-md glass-card border border-white/10 rounded-[40px] shadow-2xl overflow-hidden pointer-events-auto"
          >
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5 dark:bg-[#0F2E48]/20 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                {icon && <div className="p-1.5 bg-primary/10 rounded-lg text-primary">{icon}</div>}
                <h3 className="text-lg font-bold text-foreground tracking-tight">{title}</h3>
              </div>
              <button onClick={onClose} className="p-1.5 hover:bg-accent rounded-full text-muted-foreground transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

import { handleFirestoreError, OperationType } from '../../utils/firestoreErrorHandler';
import { checkAndAwardBadges } from '../../utils/badgeEvaluator';

export default function Profile() {
  const { user, profile, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingLogo, setUploadingLogo] = useState<'white' | 'colour' | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [isSavingStyle, setIsSavingStyle] = useState(false);
  
  // Modal states
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isStyleModalOpen, setIsStyleModalOpen] = useState(false);
  const [isQuestionnaireOpen, setIsQuestionnaireOpen] = useState(false);
  const [isDangerModalOpen, setIsDangerModalOpen] = useState(false);
  const [isBuyCreditsModalOpen, setIsBuyCreditsModalOpen] = useState(false);
  const [isChangePackageModalOpen, setIsChangePackageModalOpen] = useState(false);
  const [selectedMonthlyPackage, setSelectedMonthlyPackage] = useState<any>(null);
  const [isFullHistoryModalOpen, setIsFullHistoryModalOpen] = useState(false);
  const [creditHistory, setCreditHistory] = useState<any[]>([]);
  const [creditHistoryFilter, setCreditHistoryFilter] = useState<'all' | 'usage' | 'purchase'>('all');

  const filteredHistory = useMemo(() => {
    if (creditHistoryFilter === 'all') return creditHistory;
    return creditHistory.filter(item => {
      if (creditHistoryFilter === 'usage') return item.amount < 0;
      if (creditHistoryFilter === 'purchase') return item.amount > 0;
      return true;
    });
  }, [creditHistory, creditHistoryFilter]);

  // Company edit state
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [newCompany, setNewCompany] = useState('');

  // Name edit state
  const [isEditingName, setIsEditingName] = useState(false);
  const [newName, setNewName] = useState('');

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordScore, setPasswordScore] = useState(0);
  const [changingPassword, setChangingPassword] = useState(false);
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [isStyleProfilePopupOpen, setIsStyleProfilePopupOpen] = useState(false);
  const [isDeleteConfirmModalOpen, setIsDeleteConfirmModalOpen] = useState(false);

  const activeSessions = [
    { id: 1, device: 'Desktop', browser: 'Chrome', os: 'macOS', location: 'Budapest, HU', lastActive: 'Jelenleg aktív', isCurrent: true },
    { id: 2, device: 'Mobile', browser: 'Safari', os: 'iOS', location: 'Budapest, HU', lastActive: '2 órája', isCurrent: false },
    { id: 3, device: 'Desktop', browser: 'Firefox', os: 'Windows', location: 'Debrecen, HU', lastActive: '1 napja', isCurrent: false },
  ];

  useEffect(() => {
    if (profile) {
      setProfileData(profile);
      setLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // Fetch style profile
        const styleSnap = await getDoc(doc(db, 'styleProfiles', user.uid));
        if (styleSnap.exists()) {
          setProfileData((prev: any) => ({ ...prev, styleProfile: styleSnap.data() }));
        }

        // Fetch credit history
        const historyRef = collection(db, 'users', user.uid, 'creditHistory');
        const q = query(historyRef, limit(100)); // Get more and sort client-side for consistency
        const historySnap = await getDocs(q);
        const history = historySnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // Robust client-side sorting handling multiple date fields and formats
        history.sort((a: any, b: any) => {
          const dateA = a.createdAt || a.timestamp;
          const dateB = b.createdAt || b.timestamp;
          const timeA = dateA ? (dateA.toDate ? dateA.toDate().getTime() : new Date(dateA).getTime()) : 0;
          const timeB = dateB ? (dateB.toDate ? dateB.toDate().getTime() : new Date(dateB).getTime()) : 0;
          return timeB - timeA; // Descending
        });
        
        setCreditHistory(history);
      } catch (error: any) {
        handleFirestoreError(error, OperationType.GET, "profile-extra-data");
      }
    };

    fetchData();
  }, [user]);

  useEffect(() => {
    if (profileData?.company) {
      setNewCompany(profileData.company);
    }
    if (profileData?.name) {
      setNewName(profileData.name);
    }
  }, [profileData]);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    if (searchParams.get('buy') === 'true') {
      setIsBuyCreditsModalOpen(true);
    }
  }, [location]);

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

  const submitPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;

    if (newPassword !== confirmPassword) {
      toast.error('Az új jelszavak nem egyeznek.');
      return;
    }

    if (!isPasswordValid) {
      toast.error('Az új jelszó nem felel meg a követelményeknek (min. 8 karakter, kis/nagybetű, szám).');
      return;
    }

    setChangingPassword(true);
    try {
      // Re-authenticate first
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);

      // Update password
      await updatePassword(user, newPassword);
      
      toast.success('Jelszó sikeresen frissítve!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordScore(0);
    } catch (error: any) {
      console.error("Password change error:", error);
      if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        toast.error('A jelenlegi jelszó helytelen.');
      } else {
        toast.error('Hiba történt a jelszó módosításakor.');
      }
    } finally {
      setChangingPassword(false);
    }
  };

  const handlePackageChange = async () => {
    if (!user || !selectedMonthlyPackage) return;
    
    setLoading(true);
    try {
      const idToken = await user.getIdToken(true);
      await axios.post('/api/credits/change-package', {
        packageId: selectedMonthlyPackage.id
      }, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}` 
        }
      });

      toast.success(`Sikeresen váltottál a(z) ${selectedMonthlyPackage.name} csomagra!`);
      setIsChangePackageModalOpen(false);
      setSelectedMonthlyPackage(null);
      
      // Refresh user profile data
      window.location.reload();
    } catch (error: any) {
      console.error("Error changing package:", error);
      toast.error(error.response?.data?.error || "Hiba történt a csomagváltás során.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
      toast.success("Sikeres kijelentkezés");
      window.location.href = '/';
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Hiba a kijelentkezéskor.");
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>, variant: 'white' | 'colour') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(variant);
    
    try {
      // Compress image before uploading
      const compressImage = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = (event) => {
            const img = new window.Image();
            img.crossOrigin = "anonymous";
            img.src = event.target?.result as string;
            img.onload = () => {
              const canvas = document.createElement('canvas');
              const MAX_WIDTH = 1200; // Logos might need to be a bit larger
              const MAX_HEIGHT = 1200;
              let width = img.width;
              let height = img.height;

              if (width > height) {
                if (width > MAX_WIDTH) {
                  height = Math.round((height * MAX_WIDTH) / width);
                  width = MAX_WIDTH;
                }
              } else {
                if (height > MAX_HEIGHT) {
                  width = Math.round((width * MAX_HEIGHT) / height);
                  height = MAX_HEIGHT;
                }
              }

              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                reject(new Error('Failed to get canvas context'));
                return;
              }
              ctx.drawImage(img, 0, 0, width, height);
              
              // Compress to PNG to preserve transparency
              const dataUrl = canvas.toDataURL('image/png');
              resolve(dataUrl);
            };
            img.onerror = (error) => reject(error);
          };
          reader.onerror = (error) => reject(error);
        });
      };

      const base64String = await compressImage(file);
      
      // Check if compressed size is still too large
      const sizeInBytes = (base64String.length * 3) / 4;
      if (sizeInBytes > 700 * 1024) {
        toast.error('A logó még tömörítés után is túl nagy. Kérlek válassz egy kisebb képet.');
        setUploadingLogo(null);
        return;
      }

      await setDoc(doc(db, 'assets', `logo-${variant}`), {
        data: base64String,
        updatedAt: new Date(),
        updatedBy: user?.uid
      });
      toast.success('Logó sikeresen frissítve!');
      // Refresh page to show new logo everywhere
      window.location.reload();
    } catch (error: any) {
      if (error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.WRITE, `assets/logo-${variant}`);
      }
      console.error('Logo upload error:', error);
      toast.error('Hiba történt a mentés során. Ellenőrizd a jogosultságokat!');
    } finally {
      setUploadingLogo(null);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploadingPhoto(true);
    
    try {
      // Compress image before uploading
      const compressImage = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = (event) => {
            const img = new window.Image();
            img.crossOrigin = "anonymous";
            img.src = event.target?.result as string;
            img.onload = () => {
              const canvas = document.createElement('canvas');
              const MAX_WIDTH = 800;
              const MAX_HEIGHT = 800;
              let width = img.width;
              let height = img.height;

              if (width > height) {
                if (width > MAX_WIDTH) {
                  height = Math.round((height * MAX_WIDTH) / width);
                  width = MAX_WIDTH;
                }
              } else {
                if (height > MAX_HEIGHT) {
                  width = Math.round((width * MAX_HEIGHT) / height);
                  height = MAX_HEIGHT;
                }
              }

              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                reject(new Error('Failed to get canvas context'));
                return;
              }
              ctx.drawImage(img, 0, 0, width, height);
              
              // Compress to JPEG with 0.8 quality
              const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
              resolve(dataUrl);
            };
            img.onerror = (error) => reject(error);
          };
          reader.onerror = (error) => reject(error);
        });
      };

      const base64String = await compressImage(file);
      
      // Check if compressed size is still too large
      // Base64 string size in bytes is roughly (string.length * 3) / 4
      const sizeInBytes = (base64String.length * 3) / 4;
      if (sizeInBytes > 700 * 1024) {
        toast.error('A kép még tömörítés után is túl nagy. Kérlek válassz egy kisebb képet.');
        setUploadingPhoto(false);
        return;
      }

      await updateDoc(doc(db, 'users', user.uid), {
        photoURL: base64String
      });
      setProfileData((prev: any) => ({ ...prev, photoURL: base64String }));
      toast.success('Profilkép sikeresen frissítve!');
    } catch (error: any) {
      if (error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
      console.error('Photo upload error:', error);
      toast.error('Hiba történt a kép mentése során.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const saveCompany = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        company: newCompany
      });
      setProfileData((prev: any) => ({ ...prev, company: newCompany }));
      setIsEditingCompany(false);
      toast.success('Cégnév sikeresen frissítve!');
    } catch (error: any) {
      if (error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
      console.error('Company update error:', error);
      toast.error('Hiba történt a cégnév mentése során.');
    }
  };

  const saveName = async () => {
    if (!user) return;
    if (!newName.trim()) {
      toast.error('A név nem lehet üres.');
      return;
    }
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        name: newName.trim()
      });
      setProfileData((prev: any) => ({ ...prev, name: newName.trim() }));
      setIsEditingName(false);
      toast.success('Név sikeresen frissítve!');
    } catch (error: any) {
      if (error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
      }
      console.error('Name update error:', error);
      toast.error('Hiba történt a név mentése során.');
    }
  };

  const handleSuspendAccount = async () => {
    if (!user) return;
    if (!window.confirm('Biztosan szüneteltetni szeretnéd a fiókodat?')) return;

    try {
      const idToken = await user.getIdToken(true);
      await axios.post('/api/users/suspend', {}, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}` 
        }
      });

      toast.success('Fiók sikeresen szüneteltetve.');
      await auth.signOut();
      navigate('/login');
    } catch (error: any) {
      console.error('Account suspension error:', error);
      toast.error(error.response?.data?.error || 'Hiba történt a fiók szüneteltetése során.');
    }
  };

  const handleDeleteAccount = () => {
    setIsDangerModalOpen(false);
    setIsDeleteConfirmModalOpen(true);
  };

  const executeDeleteAccount = async () => {
    if (!user) return;

    try {
      // 1. Delete style profile
      await deleteDoc(doc(db, 'styleProfiles', user.uid));

      // 2. Delete creditHistory subcollection
      const historySnapshot = await getDocs(collection(db, 'users', user.uid, 'creditHistory'));
      for (const docSnap of historySnapshot.docs) {
        await deleteDoc(docSnap.ref);
      }

      // 3. Delete brandKits subcollection and its subcollections
      const brandKitsSnapshot = await getDocs(collection(db, 'users', user.uid, 'brandKits'));
      for (const docSnap of brandKitsSnapshot.docs) {
        // Delete subcollections for each platform
        const platforms: Platform[] = ['facebook', 'instagram', 'linkedin', 'wordpress'];
        for (const platform of platforms) {
          const platformSnapshot = await getDocs(collection(docSnap.ref, platform));
          for (const postDoc of platformSnapshot.docs) {
            await deleteDoc(postDoc.ref);
          }
        }
        // Delete the brandKit document
        await deleteDoc(docSnap.ref);
      }

      // 4. Delete user document
      await deleteDoc(doc(db, 'users', user.uid));

      // 5. Delete Auth user
      await user.delete();
      toast.success('Fiók és minden adat sikeresen törölve.');
      navigate('/login');
    } catch (error: any) {
      if (error?.code === 'permission-denied') {
        handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}`);
      }
      console.error('Account deletion error:', error);
      if (error.code === 'auth/requires-recent-login' || error.code === 'auth/user-token-expired') {
        toast.error('Biztonsági okokból kérlek, jelentkezz be újra a fiókod törléséhez.');
        await auth.signOut();
        navigate('/login');
      } else {
        toast.error('Hiba történt a fiók törlése során.');
      }
    } finally {
      setIsDeleteConfirmModalOpen(false);
    }
  };

  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [isTermsAccepted, setIsTermsAccepted] = useState(false);

  const [isBuying, setIsBuying] = useState(false);

  const handleBuyCredits = async () => {
    if (!user || !selectedPackage || !isTermsAccepted) return;
    setIsBuying(true);
    try {
      const idToken = await user.getIdToken(true);
      
      await axios.post('/api/credits/manual-purchase', {
        packageType: 'oneTime',
        packageId: selectedPackage.id
      }, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}` 
        }
      });

      setIsBuyCreditsModalOpen(false);
      setSelectedPackage(null);
      setIsTermsAccepted(false);
      toast.success('Kreditek sikeresen hozzáadva!');
      
      // Refresh user profile data
      window.location.reload();
    } catch (error: any) {
      console.error('Credit purchase error:', error);
      toast.error(error.response?.data?.error || 'Hiba történt a kreditek hozzáadásakor.');
    } finally {
      setIsBuying(false);
    }
  };

  const getPlanName = () => {
    const pkgId = profileData?.packageId || profileData?.planId;
    
    if (pkgId) {
      switch (pkgId) {
        case 'trial': return 'Próba Csomag';
        case 'starter': return 'Starter Plus';
        case 'business': return 'Business';
        case 'enterprise': return 'Enterprise Pro';
        default: break;
      }
    }

    if (profileData?.planName) return profileData.planName;
    
    // Fallback for existing users based on packageCredits
    const credits = profileData?.packageCredits || 0;
    if (credits >= 1000) return 'Enterprise Pro';
    if (credits >= 500) return 'Business';
    if (credits >= 250) return 'Starter Plus';
    if (credits >= 50) return 'Próba Csomag';
    return 'Ingyenes / Egyedi';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const packages = [
    { id: 'mini_boost', name: 'Mini Boost', credits: 20, price: '2 990 Ft', unit: 'Kb. +5–8 tartalom' },
    { id: 'standard', name: 'Standard', credits: 60, price: '6 990 Ft', unit: 'Kb. +15–25 tartalom' },
    { id: 'growth', name: 'Growth', credits: 150, price: '14 990 Ft', unit: 'Kb. +40–60 tartalom' },
    { id: 'scale', name: 'Scale', credits: 300, price: '26 990 Ft', unit: 'Kb. +80–120 tartalom' },
  ];

  const monthlyPackages = [
    { id: 'starter', name: 'Starter Plus', credits: 250, price: '19 990 Ft' },
    { id: 'business', name: 'Business', credits: 500, price: '39 990 Ft' },
    { id: 'enterprise', name: 'Enterprise Pro', credits: 1000, price: '69 990 Ft' },
  ];

  const formatHistoryDate = (item: any, options: Intl.DateTimeFormatOptions) => {
    const dateField = item.createdAt || item.timestamp;
    if (!dateField) return '-';
    
    if (typeof dateField.toDate === 'function') {
      return dateField.toDate().toLocaleString('hu-HU', options);
    }
    if (dateField instanceof Date) {
      return dateField.toLocaleString('hu-HU', options);
    }
    if (typeof dateField === 'string') {
      return new Date(dateField).toLocaleString('hu-HU', options);
    }
    return '-';
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-4">
      <Modal 
        isOpen={isChangePackageModalOpen} 
        onClose={() => {
          setIsChangePackageModalOpen(false);
          setSelectedMonthlyPackage(null);
        }} 
        title="Csomag módosítása"
        icon={<Sparkles className="w-5 h-5" />}
      >
        <div className="grid grid-cols-1 gap-4">
          {monthlyPackages.map((pkg) => (
            <PricingCard
              key={pkg.id}
              title={pkg.name}
              subtitle={`${pkg.credits} kredit / hó`}
              price={pkg.price}
              period="/ havonta"
              isSelected={selectedMonthlyPackage?.id === pkg.id}
              onClick={() => setSelectedMonthlyPackage(pkg)}
            />
          ))}
        </div>

        <div className="mt-6 space-y-4">
          <p className="text-xs text-muted-foreground">
            A csomagváltás azonnal életbe lép. Az új csomaghoz tartozó kreditek hozzáadódnak a jelenlegi egyenlegedhez.
          </p>
          <Button 
            onClick={handlePackageChange}
            disabled={!selectedMonthlyPackage || selectedMonthlyPackage.id === profileData?.planId}
            className="w-full rounded-xl font-bold"
          >
            Váltás a kiválasztott csomagra
          </Button>
        </div>
      </Modal>

      <Modal 
        isOpen={isBuyCreditsModalOpen} 
        onClose={() => setIsBuyCreditsModalOpen(false)} 
        title="Kredit vásárlás"
        icon={<Sparkles className="w-5 h-5" />}
      >
        <div className="grid grid-cols-1 gap-4">
          {packages.map((pkg) => (
            <PricingCard
              key={pkg.name}
              title={pkg.name}
              subtitle={pkg.unit}
              price={pkg.price}
              credits={pkg.credits.toLocaleString('hu-HU')}
              isSelected={selectedPackage?.name === pkg.name}
              onClick={() => setSelectedPackage(pkg)}
            />
          ))}
        </div>

        <div className="mt-6 space-y-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              checked={isTermsAccepted}
              onChange={(e) => setIsTermsAccepted(e.target.checked)}
              className="mt-1 rounded border-border text-primary focus:ring-primary"
            />
            <span className="text-xs text-muted-foreground">
              A gombra kattintva átirányítjuk a Stripe fizetési oldalára. Sikeres fizetés után a kreditek automatikusan jóváíródnak.
            </span>
          </label>
          
          <Button 
            onClick={handleBuyCredits}
            disabled={!selectedPackage || !isTermsAccepted || isBuying}
            className="w-full rounded-xl font-bold"
          >
            {isBuying ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Feldolgozás...
              </>
            ) : (
              'Fizetés'
            )}
          </Button>
        </div>
      </Modal>

      <Modal
        isOpen={isFullHistoryModalOpen}
        onClose={() => setIsFullHistoryModalOpen(false)}
        title="Teljes kredit előzmény"
        icon={<History className="w-5 h-5" />}
      >
        <div className="space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => setCreditHistoryFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                creditHistoryFilter === 'all'
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Összes
            </button>
            <button
              onClick={() => setCreditHistoryFilter('usage')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                creditHistoryFilter === 'usage'
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Felhasználás
            </button>
            <button
              onClick={() => setCreditHistoryFilter('purchase')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                creditHistoryFilter === 'purchase'
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Jóváírás
            </button>
          </div>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
            {filteredHistory.length > 0 ? (
              filteredHistory.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30 border border-border/50">
                  <div className="flex items-center gap-3">
                    {item.thumbnailUrl ? (
                      <img src={item.thumbnailUrl} alt="Thumbnail" className="w-10 h-10 rounded-lg object-cover" />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <History className="w-4 h-4 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold text-foreground">
                        {item.description || (
                          item.type === 'purchase' ? 'Kredit vásárlás' :
                          item.type === 'bonus' ? 'Bónusz jóváírás' :
                          item.type === 'refund' ? 'Kredit visszatérítés' :
                          item.type === 'usage' ? 'Kredit felhasználás' :
                          'Tranzakció'
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatHistoryDate(item, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-black ${item.amount < 0 ? 'text-destructive' : 'text-green-500'}`}>
                      {item.amount > 0 ? '+' : ''}{item.amount}
                    </span>
                    {item.price && (
                      <p className="text-xs text-muted-foreground mt-0.5">{item.price}</p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <History className="w-8 h-8 mx-auto mb-3 opacity-20" />
                <p className="text-sm font-medium">Nincs megjeleníthető előzmény</p>
              </div>
            )}
          </div>
        </div>
      </Modal>
      <div className="flex flex-col gap-3 mb-6">
        <button 
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors font-bold group w-fit text-xs"
        >
          <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          Vissza a Dashboardra
        </button>
        
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 mt-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] text-primary opacity-60">
            <div className="w-12 h-[2px] bg-primary rounded-full" />
            Account
          </div>
          <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] uppercase">
            Profil &<br />
            <span className="text-primary">Beállítások</span>
          </h1>
          <p className="text-base font-medium max-w-xl leading-relaxed opacity-70 mt-4">
            Kezeld személyes adataidat, csomagidat és biztonsági beállításaidat a SmartPhases Stúdióban.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 self-start lg:self-end">
          <Button variant="outline" onClick={handleLogout} className="bg-destructive/5 hover:bg-destructive text-destructive hover:text-white border-destructive/20 px-8 py-7 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-destructive/5 flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            Kijelentkezés
          </Button>
        </div>
      </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: User Info */}
        <div className="md:col-span-1 space-y-6">
          <div className="glass-card rounded-[40px] p-8 shadow-2xl border border-white/5 overflow-hidden relative group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="flex flex-col items-center text-center relative z-10">
              <div className="relative group">
                <div className="w-24 h-24 bg-primary/5 rounded-full flex items-center justify-center mb-4 shadow-inner border-4 border-background overflow-hidden">
                  {profileData?.photoURL ? (
                    <img src={profileData.photoURL} alt="Profilkép" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <User className="w-12 h-12 text-primary/40" />
                  )}
                  {uploadingPhoto && (
                    <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                      <Loader2 className="w-5 h-5 text-primary animate-spin" />
                    </div>
                  )}
                </div>
                <label htmlFor="photo-upload" className="absolute bottom-4 right-0 bg-primary text-primary-foreground p-1.5 rounded-full shadow-lg cursor-pointer hover:scale-110 transition-transform border-2 border-background">
                  <Camera className="w-3.5 h-3.5" />
                  <input id="photo-upload" type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} disabled={uploadingPhoto} />
                </label>
              </div>
              <div className="relative group mt-4">
                {isEditingName ? (
                  <div className="flex gap-2 items-center justify-center">
                    <Input 
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="h-8 rounded-lg text-sm text-center w-48"
                      placeholder="Teljes név"
                      autoFocus
                      onKeyDown={(e) => e.key === 'Enter' && saveName()}
                    />
                    <Button size="sm" onClick={saveName} className="h-8 px-3 rounded-lg text-xs">Mentés</Button>
                    <button onClick={() => setIsEditingName(false)} className="text-muted-foreground hover:text-foreground">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <h2 className="text-xl font-bold text-foreground tracking-tight">{profileData?.name || user?.displayName || 'Felhasználó'}</h2>
                    <button 
                      onClick={() => setIsEditingName(true)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-accent rounded-md text-muted-foreground"
                    >
                      <PenTool className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground font-medium mt-1">{user?.email}</p>
              
              <div className="mt-4 flex items-center justify-center gap-2">
                {user?.emailVerified ? (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest bg-green-500/10 text-green-500 border border-green-500/20">
                    <Shield className="w-2.5 h-2.5 mr-1.5" /> Megerősítve
                  </span>
                ) : (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest bg-primary/10 text-primary border border-primary/20">
                    Megerősítésre vár
                  </span>
                )}
              </div>
            </div>

            <div className="mt-8 border-t border-border pt-6 space-y-4">
              <div className="group">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest group-hover:text-primary transition-colors">Cég / Ügynökség</p>
                  <button 
                    onClick={() => setIsEditingCompany(!isEditingCompany)}
                    className="text-[9px] font-bold text-primary hover:underline"
                  >
                    {isEditingCompany ? 'Mégse' : 'Módosítás'}
                  </button>
                </div>
                {isEditingCompany ? (
                  <div className="flex gap-2">
                    <Input 
                      value={newCompany}
                      onChange={(e) => setNewCompany(e.target.value)}
                      className="h-8 rounded-lg text-xs"
                      placeholder="Cégnév"
                    />
                    <Button size="sm" onClick={saveCompany} className="h-8 px-2 rounded-lg text-xs">Mentés</Button>
                  </div>
                ) : (
                  <p className="text-base font-bold text-foreground">{profileData?.company || '-'}</p>
                )}
              </div>
              <div className="group">
                <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest mb-1 group-hover:text-primary transition-colors">Aktuális csomag</p>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <p className="text-base font-bold text-foreground">{getPlanName()}</p>
                </div>
              </div>
              <div className="group">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest group-hover:text-primary transition-colors">Kreditek</p>
                  <p className="text-xs font-black text-primary">
                    {(profileData?.credits || 0).toLocaleString('hu-HU')} / {(profileData?.packageCredits || 100).toLocaleString('hu-HU')}
                  </p>
                </div>
                <div className="h-1.5 bg-primary/10 rounded-full overflow-hidden mb-4">
                  <div 
                    className="h-full bg-primary rounded-full transition-all duration-500" 
                    style={{ width: `${Math.min(100, ((profileData?.credits || 0) / (profileData?.packageCredits || 100)) * 100)}%` }}
                  />
                </div>
                <div className="space-y-2">
                  <Button 
                    onClick={() => setIsBuyCreditsModalOpen(true)}
                    className="w-full rounded-xl font-bold"
                  >
                    Kredit vásárlás
                  </Button>
                  <Button 
                    variant="outline"
                    onClick={() => setIsChangePackageModalOpen(true)}
                    className="w-full rounded-xl font-bold text-xs"
                  >
                    Csomag módosítása
                  </Button>
                </div>
              </div>
              <div className="group">
                <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest mb-1 group-hover:text-primary transition-colors">Regisztráció ideje</p>
                <p className="text-base font-bold text-foreground">
                  {profileData?.createdAt && typeof profileData.createdAt.toDate === 'function' 
                    ? profileData.createdAt.toDate().toLocaleDateString('hu-HU') 
                    : (profileData?.createdAt instanceof Date ? profileData.createdAt.toLocaleDateString('hu-HU') : '-')}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Settings */}
        <div className="md:col-span-2 space-y-6">
          {/* Credit History Card */}
          <div className="glass-card rounded-[40px] p-8 shadow-2xl border border-white/5 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner group-hover:scale-110 transition-all duration-500">
                  <History className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground tracking-tight">Kredit Előzmények</h3>
                  <p className="text-xs text-muted-foreground font-medium">Tranzakciók követése</p>
                </div>
              </div>
              <div className="flex items-center gap-1 sm:gap-2 bg-[#0F2E48]/5 dark:bg-white/5 p-1.5 rounded-2xl border border-white/5 shadow-inner shrink-0 overflow-x-auto no-scrollbar pointer-events-auto">
                <button 
                  onClick={() => setCreditHistoryFilter('all')}
                  className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all ${creditHistoryFilter === 'all' ? 'glass-card shadow-lg text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Összes
                </button>
                <button 
                  onClick={() => setCreditHistoryFilter('usage')}
                  className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all ${creditHistoryFilter === 'usage' ? 'glass-card shadow-lg text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Használat
                </button>
                <button 
                  onClick={() => setCreditHistoryFilter('purchase')}
                  className={`px-4 py-2 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all ${creditHistoryFilter === 'purchase' ? 'glass-card shadow-lg text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Vásárlás
                </button>
              </div>
            </div>

            <div className="space-y-4 relative z-10">
              {filteredHistory.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground italic text-xs">
                  Még nincsenek tranzakciók.
                </div>
              ) : (
                <>
                  {filteredHistory.slice(0, 5).map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-2xl border border-border/50 hover:border-primary/30 transition-all group/item">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-background border border-border flex items-center justify-center">
                          {item.thumbnail ? (
                            <img src={item.thumbnail} alt="" className="w-full h-full object-cover" />
                          ) : (
                            item.type === 'purchase' ? <Sparkles className="w-5 h-5 text-primary" /> : <PenTool className="w-5 h-5 text-muted-foreground/40" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-foreground line-clamp-1">
                            {item.description || (
                              item.type === 'purchase' ? 'Kredit vásárlás' :
                              item.type === 'bonus' ? 'Bónusz jóváírás' :
                              item.type === 'refund' ? 'Kredit visszatérítés' :
                              item.type === 'usage' ? 'Kredit felhasználás' :
                              'Tranzakció'
                            )}
                          </p>
                          <p className="text-[10px] text-muted-foreground font-medium">
                            {formatHistoryDate(item, {
                              year: 'numeric',
                              month: '2-digit',
                              day: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`text-sm font-black ${item.amount < 0 ? 'text-destructive' : 'text-green-500'}`}>
                          {item.amount > 0 ? '+' : ''}{item.amount}
                        </p>
                        {item.price && (
                          <p className="text-[10px] font-bold text-muted-foreground">{item.price}</p>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {creditHistory.length > 0 && (
                    <button 
                      onClick={() => setIsFullHistoryModalOpen(true)}
                      className="w-full py-3 mt-2 text-xs font-bold text-primary uppercase tracking-widest hover:bg-primary/5 rounded-xl transition-colors border border-dashed border-primary/20"
                    >
                      Teljes előzmény megtekintése
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Password Change Card */}
          {!user?.providerData.some(p => p.providerId === 'google.com') && (
          <button 
            onClick={() => setIsPasswordModalOpen(true)}
            className="w-full glass-card rounded-[32px] p-8 shadow-2xl border border-white/5 hover:border-primary/40 transition-all text-left group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="flex items-center gap-4 mb-4 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shadow-inner group-hover:scale-110 transition-all duration-500">
                <Key className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground tracking-tight">Jelszó módosítása</h3>
                <p className="text-xs text-muted-foreground font-medium">Biztonsági frissítés</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed relative z-10">
              Rendszeres időközönként ajánlott frissíteni a jelszót a biztonság érdekében.
            </p>
          </button>
          )}

          {/* Danger Zone Card */}
          <div className="glass-card rounded-[32px] p-8 shadow-2xl border border-destructive/10 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-destructive/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center shadow-inner group-hover:scale-110 transition-all duration-500">
                  <Trash2 className="w-6 h-6 text-destructive" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground tracking-tight">Veszélyzóna</h3>
                  <p className="text-xs text-muted-foreground font-medium">Fiók szüneteltetése vagy törlése</p>
                </div>
              </div>
              <Button 
                variant="outline" 
                onClick={() => setIsDangerModalOpen(true)}
                className="rounded-2xl border-destructive/20 text-destructive hover:bg-destructive hover:text-white font-black transition-all text-xs h-11 px-8 w-full sm:w-auto"
              >
                Kezelés
              </Button>
            </div>
          </div>

          {/* Admin System Settings */}
          {isAdmin && (
            <div className="bg-card rounded-[32px] p-6 shadow-xl border border-border relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-primary/20" />
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-foreground tracking-tight">Rendszer</h3>
                  <p className="text-[10px] text-muted-foreground font-medium">Logók kezelése</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* White Logo Upload */}
                <div className="p-4 bg-muted/30 rounded-2xl border border-border/50">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Sötét Mód Logó</p>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-full h-16 bg-zinc-900 rounded-xl flex items-center justify-center border border-border p-2">
                      <Logo className="max-h-full max-w-full object-contain" forceVariant="white" />
                    </div>
                    <Label htmlFor="logo-white" className="w-full">
                      <div className="w-full h-9 rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-all flex items-center justify-center cursor-pointer group">
                        {uploadingLogo === 'white' ? (
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        ) : (
                          <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground group-hover:text-primary">
                            <Upload className="w-3 h-3" />
                            Feltöltés
                          </div>
                        )}
                      </div>
                      <input id="logo-white" type="file" className="hidden" accept="image/*" onChange={(e) => handleLogoUpload(e, 'white')} disabled={!!uploadingLogo} />
                    </Label>
                  </div>
                </div>

                {/* Colour Logo Upload */}
                <div className="p-4 bg-muted/30 rounded-2xl border border-border/50">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-3">Világos Mód Logó</p>
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-full h-16 bg-white rounded-xl flex items-center justify-center border border-border p-2">
                      <Logo className="max-h-full max-w-full object-contain" forceVariant="colour" />
                    </div>
                    <Label htmlFor="logo-colour" className="w-full">
                      <div className="w-full h-9 rounded-lg border-2 border-dashed border-border hover:border-primary/50 transition-all flex items-center justify-center cursor-pointer group">
                        {uploadingLogo === 'colour' ? (
                          <Loader2 className="w-4 h-4 animate-spin text-primary" />
                        ) : (
                          <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground group-hover:text-primary">
                            <Upload className="w-3 h-3" />
                            Feltöltés
                          </div>
                        )}
                      </div>
                      <input id="logo-colour" type="file" className="hidden" accept="image/*" onChange={(e) => handleLogoUpload(e, 'colour')} disabled={!!uploadingLogo} />
                    </Label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
          <Modal 
            isOpen={isPasswordModalOpen} 
            onClose={() => setIsPasswordModalOpen(false)} 
            title="Jelszó módosítása"
            icon={<Lock className="w-5 h-5" />}
          >
            <form onSubmit={submitPasswordChange} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="currentPassword" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Jelenlegi jelszó</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="h-12 rounded-xl bg-muted/50 border border-border focus:bg-background focus:border-primary px-4 font-medium transition-all"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="newPassword" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Új jelszó</Label>
                <Input
                  id="newPassword"
                  type="password"
                  required
                  value={newPassword}
                  onChange={handlePasswordChange}
                  className="h-12 rounded-xl bg-muted/50 border border-border focus:bg-background focus:border-primary px-4 font-medium transition-all"
                />
                {newPassword && (
                  <div className="mt-3 flex gap-1.5 h-1.5 px-1">
                    {[1, 2, 3, 4].map((index) => (
                      <div
                        key={index}
                        className={`flex-1 rounded-full transition-all duration-500 ${
                          rulesMet >= index
                            ? rulesMet < 3 ? 'bg-destructive shadow-[0_0_10px_rgba(239,68,68,0.3)]' : rulesMet < 4 ? 'bg-primary shadow-[0_0_10px_rgba(217,139,43,0.3)]' : 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.3)]'
                            : 'bg-muted'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Új jelszó újra</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-12 rounded-xl bg-muted/50 border border-border focus:bg-background focus:border-primary px-4 font-medium transition-all"
                />
              </div>

              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={changingPassword || !currentPassword || !newPassword || newPassword !== confirmPassword || !isPasswordValid}
                  className="w-full h-12 rounded-xl font-bold shadow-xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  {changingPassword ? <Loader2 className="w-5 h-5 mr-3 animate-spin" /> : null}
                  Jelszó frissítése
                </Button>
              </div>
            </form>
          </Modal>

          <Modal 
            isOpen={isStyleModalOpen} 
            onClose={() => setIsStyleModalOpen(false)} 
            title="Brand profil beállítások"
            icon={<PenTool className="w-5 h-5" />}
          >
            <div className="space-y-4">
              <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 mb-4">
                <p className="text-xs text-primary font-medium leading-relaxed">
                  Töltsd ki brand profil kérdőívünket, hogy AI-nk pontosan az Te hangodon tudjon megszólalni!
                </p>
                <Button 
                  onClick={() => {
                    setIsStyleModalOpen(false);
                    setIsQuestionnaireOpen(true);
                  }}
                  className="w-full mt-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  {profileData?.styleProfile?.executiveSummary ? 'Kérdőív újratöltése' : 'Kérdőív kitöltése'}
                </Button>
              </div>

              {profileData?.styleProfile?.executiveSummary && (
                <div className="p-4 bg-muted/30 rounded-2xl border border-border mb-4 max-h-[300px] overflow-y-auto custom-scrollbar">
                  <StyleProfileChart styleRatios={profileData.styleProfile.styleRatios || {}} />
                  <StyleProfileDisplay brandKit={profileData.styleProfile} />
                  <Button onClick={() => setIsStyleProfilePopupOpen(true)} variant="outline" className="mt-2 w-full">Részletek megtekintése</Button>
                </div>
              )}

              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Hangnem</Label>
                <Input 
                  value={profileData?.styleProfile?.tone || ''}
                  onChange={(e) => setProfileData(prev => prev ? {...prev, styleProfile: {...(prev.styleProfile || {}), tone: e.target.value}} : null)}
                  placeholder="Pl. Szakmai, barátságos, humoros..."
                  className="h-10 rounded-xl bg-muted/50 border border-border focus:bg-background focus:border-primary px-4 font-medium transition-all"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Megszólítás</Label>
                <Input 
                  value={profileData?.styleProfile?.address || ''}
                  onChange={(e) => setProfileData(prev => prev ? {...prev, styleProfile: {...(prev.styleProfile || {}), address: e.target.value}} : null)}
                  placeholder="Pl. Tegező, Magázó..."
                  className="h-10 rounded-xl bg-muted/50 border border-border focus:bg-background focus:border-primary px-4 font-medium transition-all"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Tiltott szavak</Label>
                <Input 
                  value={profileData?.styleProfile?.forbiddenWords || ''}
                  onChange={(e) => setProfileData(prev => prev ? {...prev, styleProfile: {...(prev.styleProfile || {}), forbiddenWords: e.target.value}} : null)}
                  placeholder="Vesszővel elválasztva..."
                  className="h-10 rounded-xl bg-muted/50 border border-border focus:bg-background focus:border-primary px-4 font-medium transition-all"
                />
              </div>
              <Button 
                onClick={async () => {
                  if (!user) return;
                  setIsSavingStyle(true);
                  try {
                    await setDoc(doc(db, 'styleProfiles', user.uid), {
                        userId: user.uid,
                        tone: profileData?.styleProfile?.tone || '',
                        address: profileData?.styleProfile?.address || '',
                        forbiddenWords: profileData?.styleProfile?.forbiddenWords || ''
                      }, { merge: true });
                    toast.success('Brand profil frissítve');
                    setIsStyleModalOpen(false);
                  } catch (error: any) {
                    console.error('Style profile save error:', error);
                    if (error?.code === 'permission-denied') {
                      handleFirestoreError(error, OperationType.WRITE, `styleProfiles/${user.uid}`);
                    } else {
                      toast.error('Hiba a mentés során: ' + (error.message || 'Ismeretlen hiba'));
                    }
                  } finally {
                    setIsSavingStyle(false);
                  }
                }}
                disabled={isSavingStyle}
                className="w-full h-10 rounded-xl font-bold shadow-xl shadow-primary/20 mt-2"
              >
                {isSavingStyle ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Mentés
              </Button>
            </div>
          </Modal>

          <Modal
            isOpen={isQuestionnaireOpen}
            onClose={() => setIsQuestionnaireOpen(false)}
            title="Brand profil Kérdőív"
            icon={<Sparkles className="w-5 h-5" />}
          >
            <div className="max-h-[85vh] overflow-y-auto pr-2 custom-scrollbar">
              <CreateProfileWizard 
                onComplete={async (data) => {
                  if (!user) return;
                  setIsSavingStyle(true);
                  try {
                    await setDoc(doc(db, 'styleProfiles', user.uid), {
                      userId: user.uid,
                      styleProfile: { ...data },
                      updatedAt: new Date()
                    }, { merge: true });
                    
                    setProfileData((prev: any) => ({
                      ...prev,
                      styleProfile: {
                        ...(prev?.styleProfile || {}),
                        ...data
                      }
                    }));
                    
                    toast.success('Brand profil sikeresen elmentve!');
                    setIsQuestionnaireOpen(false);
                  } catch (error: any) {
                    console.error('Error saving style profile:', error);
                    handleFirestoreError(error, OperationType.WRITE, `styleProfiles/${user.uid}`);
                  } finally {
                    setIsSavingStyle(false);
                  }
                }}
                onCancel={() => setIsQuestionnaireOpen(false)}
              />
            </div>
          </Modal>

          <Modal 
            isOpen={isDangerModalOpen} 
            onClose={() => setIsDangerModalOpen(false)} 
            title="Veszélyzóna kezelése"
            icon={<AlertTriangle className="w-5 h-5 text-destructive" />}
          >
            <div className="space-y-6">
              <div className="p-6 bg-destructive/5 border border-destructive/10 rounded-2xl">
                <p className="text-sm text-destructive font-medium leading-relaxed">
                  Itt kezelheted a fiókod felfüggesztését vagy végleges törlését. Kérjük, légy óvatos, a törlés nem vonható vissza.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4">
                <Button 
                  variant="outline" 
                  onClick={handleSuspendAccount}
                  className="h-14 rounded-2xl border-orange-500/20 text-orange-500 hover:bg-orange-500 hover:text-white font-bold transition-all"
                >
                  <PauseCircle className="w-5 h-5 mr-2" /> Fiók szüneteltetése
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleDeleteAccount}
                  className="h-14 rounded-2xl border-destructive/20 text-destructive hover:bg-destructive hover:text-white font-bold transition-all"
                >
                  <Trash2 className="w-5 h-5 mr-2" /> Fiók törlése
                </Button>
              </div>
            </div>
          </Modal>

      {isStyleProfilePopupOpen && profileData?.styleProfile && (
        <StyleProfileDetailsPopup 
          profile={profileData.styleProfile} 
          onClose={() => setIsStyleProfilePopupOpen(false)} 
        />
      )}

      <Modal
        isOpen={isDeleteConfirmModalOpen}
        onClose={() => setIsDeleteConfirmModalOpen(false)}
        title="Fiók végleges törlése"
        icon={<Trash2 className="w-5 h-5 text-destructive" />}
      >
        <div className="space-y-6">
          <p className="text-sm text-muted-foreground">
            Biztosan véglegesen törölni szeretnéd a fiókodat? Ez a művelet nem vonható vissza, és minden adatod elveszik.
          </p>
          <div className="flex gap-4">
            <Button variant="outline" onClick={() => setIsDeleteConfirmModalOpen(false)} className="flex-1">
              Mégsem
            </Button>
            <Button variant="destructive" onClick={executeDeleteAccount} className="flex-1">
              Fiók törlése
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
