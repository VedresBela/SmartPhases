import { BADGES } from '../constants/badges';
import { UserProfile, GeneratedContent, Platform } from '../types';
import { collection, getDocs, doc, updateDoc, getDoc, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import toast from 'react-hot-toast';
import React from 'react';

export const evaluateBadges = (
  user: UserProfile,
  posts: GeneratedContent[],
  transactions: any[]
): string[] => {
  const unlockedIds = new Set<string>(user.unlockedBadges?.map(b => b.id) || []);

  // 1. Kreditvásárlás
  const purchaseCount = transactions.filter(t => t.type === 'purchase').length;
  // Estimate months subscribed based on unique months of purchases
  const purchaseMonths = new Set(
    transactions
      .filter(t => t.type === 'purchase')
      .map(t => {
        try {
          const dateVal = t.createdAt || t.timestamp;
          if (!dateVal) return '';
          // Handle Firestore Timestamp objects
          let date: Date;
          if (dateVal && typeof dateVal === 'object' && 'toDate' in dateVal) {
            date = dateVal.toDate();
          } else {
            date = new Date(dateVal);
          }
          
          const parts = new Intl.DateTimeFormat('hu-HU', {
            year: 'numeric',
            month: '2-digit',
            timeZone: 'Europe/Budapest'
          }).formatToParts(date);
          
          const y = parts.find(part => part.type === 'year')?.value;
          const m = parts.find(part => part.type === 'month')?.value;
          
          return `${y}-${m}`;
        } catch (e) {
          return '';
        }
      })
      .filter(Boolean)
  ).size;

  BADGES.filter(b => b.category === 'Kreditvásárlás').forEach(b => {
    if (b.id.startsWith('cp_') && parseInt(b.id.split('_')[1]) <= 7) {
      if (purchaseCount >= b.req) unlockedIds.add(b.id);
    } else if (b.id === 'cp_8' && purchaseMonths >= 3) unlockedIds.add(b.id);
    else if (b.id === 'cp_9' && purchaseMonths >= 6) unlockedIds.add(b.id);
    else if (b.id === 'cp_10' && purchaseMonths >= 12) unlockedIds.add(b.id);
  });

  // 2. Posztgenerálás
  const postCount = posts.length;
  BADGES.filter(b => b.category === 'Posztgenerálás').forEach(b => {
    if (postCount >= b.req) unlockedIds.add(b.id);
  });

  // 3. Kreditfelhasználás
  const totalSpent = Math.abs(
    transactions
      .filter(t => t.type === 'usage' || t.amount < 0)
      .reduce((sum, t) => sum + t.amount, 0)
  );
  BADGES.filter(b => b.category === 'Kreditfelhasználás').forEach(b => {
    if (totalSpent >= b.req) unlockedIds.add(b.id);
  });

  // 4. WordPress
  const wpCount = posts.filter(p => p.platform === 'wordpress').length;
  BADGES.filter(b => b.category === 'WordPress').forEach(b => {
    if (wpCount >= b.req) unlockedIds.add(b.id);
  });

  // 5. Facebook
  const fbCount = posts.filter(p => p.platform === 'facebook').length;
  BADGES.filter(b => b.category === 'Facebook').forEach(b => {
    if (fbCount >= b.req) unlockedIds.add(b.id);
  });

  // 6. Kombinált/Speciális
  // Streak calculation
  const postDates = [...new Set(posts.map(p => {
    try {
      const dateVal = p.createdAt as any;
      if (!dateVal) return '';
      let date: Date;
      if (dateVal && typeof dateVal === 'object' && 'toDate' in dateVal) {
        date = dateVal.toDate();
      } else {
        date = new Date(dateVal);
      }
      
      const parts = new Intl.DateTimeFormat('hu-HU', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        timeZone: 'Europe/Budapest'
      }).formatToParts(date);
      
      const y = parts.find(part => part.type === 'year')?.value;
      const m = parts.find(part => part.type === 'month')?.value;
      const d = parts.find(part => part.type === 'day')?.value;
      
      return `${y}-${m}-${d}`;
    } catch (e) {
      return '';
    }
  }).filter(Boolean))].sort();
  let maxStreak = 0;
  let currentStreak = 0;
  let lastDate: Date | null = null;

  postDates.forEach(dateStr => {
    const date = new Date(dateStr);
    if (!lastDate) {
      currentStreak = 1;
    } else {
      const diffDays = Math.floor((date.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
      if (diffDays === 1) {
        currentStreak++;
      } else if (diffDays > 1) {
        currentStreak = 1;
      }
    }
    if (currentStreak > maxStreak) maxStreak = currentStreak;
    lastDate = date;
  });

  const platformsUsed = new Set(posts.map(p => p.platform)).size;
  const campaignsCreated = new Set(posts.map(p => p.campaignTitle).filter(Boolean)).size;

  // Night Owl calculation (posts between midnight and 4am Budapest time)
  const nightOwlPosts = posts.filter(p => {
    try {
      const dateVal = p.createdAt as any;
      if (!dateVal) return false;
      let date: Date;
      if (dateVal && typeof dateVal === 'object' && 'toDate' in dateVal) {
        date = dateVal.toDate();
      } else {
        date = new Date(dateVal);
      }
      const hour = parseInt(new Intl.DateTimeFormat('en-GB', {
        hour: 'numeric',
        hourCycle: 'h23',
        timeZone: 'Europe/Budapest'
      }).format(date));
      return hour >= 0 && hour < 4;
    } catch (e) {
      return false;
    }
  }).length;

  // Activity calculation (simplified: posts * 10 + campaigns * 50)
  const activityPoints = (posts.length * 10) + (campaignsCreated * 50);

  BADGES.filter(b => b.category === 'Kombinált/Speciális').forEach(b => {
    const num = parseInt(b.id.split('_')[1]);
    if (num <= 10 && maxStreak >= num) unlockedIds.add(b.id);
    else if (num === 14 && maxStreak >= 14) unlockedIds.add(b.id);
    else if (num > 10 && num <= 20 && platformsUsed >= (num - 10)) unlockedIds.add(b.id);
    else if (num > 20 && num <= 30 && campaignsCreated >= (num - 20)) unlockedIds.add(b.id);
    else if (num > 30 && num <= 40 && nightOwlPosts >= (num - 30)) unlockedIds.add(b.id);
    else if (num > 40 && num <= 50 && activityPoints >= (num - 40) * 100) unlockedIds.add(b.id);
  });

  return Array.from(unlockedIds);
};

export const checkAndAwardBadges = async (userId: string) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (!userDoc.exists()) return;
    const userProfile = { uid: userId, ...userDoc.data() } as UserProfile;

    const platforms: Platform[] = ['facebook', 'instagram', 'linkedin', 'wordpress'];
    const brandKitsSnap = await getDocs(collection(db, 'users', userId, 'brandKits'));
    const brandKits = brandKitsSnap.docs.map(d => d.id);
    
    let allPosts: GeneratedContent[] = [];
    for (const kitId of brandKits) {
      for (const platform of platforms) {
        const path = `users/${userId}/brandKits/${kitId}/${platform}`;
        // Limit to 50 items per platform per kit for evaluation
        const postsSnap = await getDocs(query(collection(db, path), orderBy('createdAt', 'desc'), limit(50)));
        const platformPosts = postsSnap.docs.map(d => ({ 
          id: d.id, 
          platform,
          ...d.data() 
        } as GeneratedContent));
        allPosts = [...allPosts, ...platformPosts];
      }
    }

    // Limit to 100 most recent transactions
    const txSnap = await getDocs(query(collection(db, 'users', userId, 'creditHistory'), orderBy('createdAt', 'desc'), limit(100)));
    const transactions = txSnap.docs.map(d => ({ id: d.id, ...d.data() }));

    const newlyUnlocked = evaluateBadges(userProfile, allPosts, transactions);
    const currentUnlocked = userProfile.unlockedBadges?.map(b => b.id) || [];
    const newBadgeIds = newlyUnlocked.filter(id => !currentUnlocked.includes(id));

    if (newBadgeIds.length > 0) {
      const newBadgesData = newlyUnlocked.map(id => {
        const existing = userProfile.unlockedBadges?.find(b => b.id === id);
        return existing || { id, unlockedAt: new Date().toISOString() };
      });

      await updateDoc(doc(db, 'users', userId), {
        unlockedBadges: newBadgesData
      });

      newBadgeIds.forEach(id => {
        const badge = BADGES.find(b => b.id === id);
        if (badge) {
          toast.custom((t) => (
            <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-white dark:bg-gray-800 shadow-sm rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5`}>
              <div className="flex-1 w-0 p-4">
                <div className="flex items-start">
                  <div className="flex-shrink-0 pt-0.5">
                    <div className={`w-10 h-10 rounded-lg ${badge.bg} flex items-center justify-center`}>
                      {React.createElement(badge.icon, { className: `w-6 h-6 ${badge.color}` })}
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
    console.error('Error checking badges:', error);
  }
};
