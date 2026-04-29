import React, { useState, useEffect, useMemo } from 'react';
import { Award, Lock, CheckCircle2 } from 'lucide-react';
import { BADGES } from '../constants/badges';
import { useAuth } from '../hooks/useAuth';
import { collection, doc, updateDoc, getDoc } from 'firebase/firestore';
import { getDocsOptimized } from '../utils/firestoreCache';
import { db } from '../firebase/firebase';
import { evaluateBadges } from '../utils/badgeEvaluator';
import { GeneratedContent, UserProfile, Platform } from '../types';
import toast from 'react-hot-toast';

export default function Badges() {
  const { user } = useAuth();
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('Összes');

  useEffect(() => {
    const fetchAndEvaluate = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        // Fetch user profile
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (!userDoc.exists()) return;
        const userProfile = { uid: user.uid, ...userDoc.data() } as UserProfile;

        // Optimization: Use memory cache or short-circuit if we have profile badges and haven't generated anything new
        const lastEval = localStorage.getItem(`last_badge_eval_${user.uid}`);
        const now = Date.now();
        if (lastEval && (now - parseInt(lastEval) < 300000) && userProfile.unlockedBadges) {
          console.log('[Badges] Using recently evaluated badges from profile');
          setUnlockedIds(userProfile.unlockedBadges.map(b => b.id));
          setLoading(false);
          return;
        }

        // Fetch user's posts from all brand kits and platforms
        const platforms: Platform[] = ['facebook', 'instagram', 'linkedin', 'wordpress'];
        
        // Use optimized fetcher for brand kits
        const brandKits = await getDocsOptimized(collection(db, 'users', user.uid, 'brandKits'), `brand_kits_${user.uid}`);
        const brandKitIds = brandKits.map(d => d.id);
        
        let allPosts: GeneratedContent[] = [];
        for (const kitId of brandKitIds) {
          for (const platform of platforms) {
            const path = `users/${user.uid}/brandKits/${kitId}/${platform}`;
            const posts = await getDocsOptimized(collection(db, path), `posts_${user.uid}_${kitId}_${platform}`);
            allPosts = [...allPosts, ...posts as GeneratedContent[]];
          }
        }

        // Fetch user's transactions with optimization
        const transactions = await getDocsOptimized(collection(db, 'users', user.uid, 'creditHistory'), `history_${user.uid}`);

        const newlyUnlocked = evaluateBadges(userProfile, allPosts, transactions);
        
        setUnlockedIds(newlyUnlocked);
        localStorage.setItem(`last_badge_eval_${user.uid}`, now.toString());

        // Update user profile if there are new badges
        const currentUnlocked = userProfile.unlockedBadges?.map(b => b.id) || [];
        const newBadgeIds = newlyUnlocked.filter(id => !currentUnlocked.includes(id));

        if (newBadgeIds.length > 0) {
          const newBadgesData = newlyUnlocked.map(id => {
            const existing = userProfile.unlockedBadges?.find(b => b.id === id);
            return existing || { id, unlockedAt: new Date().toISOString() };
          });

          await updateDoc(doc(db, 'users', user.uid), {
            unlockedBadges: newBadgesData
          });

          // Show congratulations popup for new badges
          newBadgeIds.forEach(id => {
            const badge = BADGES.find(b => b.id === id);
            if (badge) {
              toast.custom((t) => (
                <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-white dark:bg-gray-800 shadow-sm rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}>
                  <div className="flex-1 w-0 p-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0 pt-0.5">
                        <div className={`w-10 h-10 rounded-lg ${badge.bg} flex items-center justify-center`}>
                          <badge.icon className={`w-6 h-6 ${badge.color}`} />
                        </div>
                      </div>
                      <div className="ml-3 flex-1">
                        <p className="text-sm font-bold text-gray-900 dark:text-white">
                          Gratulálunk! Új jelvényt szereztél!
                        </p>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                          <span className="font-semibold text-primary">{badge.name}</span> - {badge.description}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="flex border-l border-gray-200 dark:border-gray-700">
                    <button
                      onClick={() => toast.dismiss(t.id)}
                      className="w-full border border-transparent rounded-none rounded-r-2xl p-4 flex items-center justify-center text-sm font-medium text-primary hover:text-primary/80 focus:outline-none"
                    >
                      Bezárás
                    </button>
                  </div>
                </div>
              ), { duration: 5000 });
            }
          });
        }
      } catch (error) {
        console.error('Error evaluating badges:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAndEvaluate();
  }, [user]);

  const categories = ['Összes', ...Array.from(new Set(BADGES.map(b => b.category)))];

  const filteredBadges = useMemo(() => {
    if (selectedCategory === 'Összes') return BADGES;
    return BADGES.filter(b => b.category === selectedCategory);
  }, [selectedCategory]);

  const unlockedCount = unlockedIds.length;
  const totalCount = BADGES.length;
  const progress = Math.round((unlockedCount / totalCount) * 100);

  return (
    <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 mt-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] text-primary opacity-60">
            <div className="w-12 h-[2px] bg-primary rounded-full" />
            Trophies
          </div>
          <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] uppercase">
            Jelvények &<br />
            <span className="text-primary">Eredmények</span>
          </h1>
          <p className="text-base font-medium max-w-xl leading-relaxed opacity-70 mt-4">
            Kövesd nyomon a fejlődésedet és szerezz új jelvényeket az aktivitásod alapján a SmartPhases Stúdióban.
          </p>
        </div>
        
        <div className="bg-[#0F2E48]/5 dark:bg-[#0F2E48]/20 backdrop-blur-md rounded-[32px] p-6 border border-[#0F2E48]/5 dark:border-white/10 shadow-xl self-start lg:self-end min-w-[240px]">
          <div className="flex items-center gap-4 mb-2">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-primary/20`}>
              <Award className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-40">Haladás</p>
              {loading ? (
                <div className="h-7 w-24 bg-primary/10 animate-pulse rounded-lg" />
              ) : (
                <p className="text-lg font-black">{unlockedCount} / {totalCount} <span className="text-xs opacity-40">({progress}%)</span></p>
              )}
            </div>
          </div>
          <div className="w-full h-2 bg-[#0F2E48]/10 dark:bg-white/5 rounded-full overflow-hidden">
            <div 
              className={`h-full bg-primary transition-all duration-1000 ease-out ${loading ? 'animate-pulse opacity-50' : ''}`}
              style={{ width: `${loading ? 10 : progress}%` }}
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 space-y-6">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
            <Award className="w-6 h-6 text-primary absolute inset-0 m-auto animate-pulse" />
          </div>
          <p className="text-sm font-black uppercase tracking-widest text-muted-foreground animate-pulse">Adatok szinkronizálása...</p>
        </div>
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all duration-300 ${
                  selectedCategory === cat
                    ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-105'
                    : 'bg-[#0F2E48]/5 dark:bg-white/5 border border-white/10 text-muted-foreground hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 hover:text-foreground'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredBadges.map(badge => {
              const isUnlocked = unlockedIds.includes(badge.id);
              const Icon = badge.icon;

              return (
                <div 
                  key={badge.id}
                  className={`glass-card rounded-[32px] p-8 relative overflow-hidden group transition-all duration-500 ${
                    isUnlocked 
                      ? 'border border-primary/20 bg-primary/5 hover:-translate-y-2' 
                      : 'opacity-50 grayscale border-dashed border-white/10'
                  }`}
                >
                  {/* Background decoration for unlocked */}
                  {isUnlocked && (
                    <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary/10 blur-[64px] rounded-full transition-opacity group-hover:opacity-100 opacity-50" />
                  )}

                  <div className="flex items-start justify-between mb-8">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner transition-all duration-500 ${
                      isUnlocked ? 'bg-primary/20 scale-110' : 'bg-[#0F2E48]/10 dark:bg-white/5'
                    }`}>
                      <Icon className={`w-7 h-7 ${isUnlocked ? 'text-primary' : 'text-muted-foreground/40'}`} />
                    </div>
                    {isUnlocked ? (
                      <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center shadow-sm">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#0F2E48]/10 dark:bg-white/5 text-muted-foreground/30 flex items-center justify-center">
                        <Lock className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                  
                  <h3 className={`text-lg font-black tracking-tight mb-2 ${isUnlocked ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {badge.name}
                  </h3>
                  <p className="text-sm font-medium leading-relaxed opacity-60">
                    {badge.description}
                  </p>
                  
                  <div className="mt-6 pt-6 border-t border-white/5">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40">
                      {badge.category}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
