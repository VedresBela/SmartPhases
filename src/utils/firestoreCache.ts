import { Query, getDocs, QuerySnapshot, DocumentData, getDocsFromCache, getDocsFromServer } from 'firebase/firestore';

interface CacheEntry {
  timestamp: number;
  data: any[];
}

const cache: Record<string, CacheEntry> = {};
const CACHE_TTL = 1000 * 60 * 5; // 5 minutes
const PERSISTENT_PREFIX = 'fs_cache_';

/**
 * Custom wrapper for getDocs that implements a simple memory cache
 * with localStorage persistence to reduce Firestore read quota usage.
 */
export async function getDocsOptimized(q: Query<DocumentData>, cacheKey: string, forceRefresh = false) {
  const now = Date.now();
  
  // 1. Check memory cache
  if (!forceRefresh && cache[cacheKey] && (now - cache[cacheKey].timestamp < CACHE_TTL)) {
    console.log(`[Firestore Cache] Returning memory cached data for: ${cacheKey}`);
    return cache[cacheKey].data;
  }

  // 2. Check localStorage if memory cache is empty or stale, and forceRefresh is false
  if (!forceRefresh) {
    const persistentKey = PERSISTENT_PREFIX + cacheKey;
    const stored = localStorage.getItem(persistentKey);
    if (stored) {
      try {
        const entry: CacheEntry = JSON.parse(stored);
        if (now - entry.timestamp < CACHE_TTL) {
          console.log(`[Firestore Cache] Returning persistent cached data for: ${cacheKey}`);
          // Update memory cache
          cache[cacheKey] = entry;
          return entry.data;
        }
      } catch (e) {
        localStorage.removeItem(persistentKey);
      }
    }
  }

  try {
    // Attempt to get from Firestore server
    console.log(`[Firestore Cache] Fetching from server: ${cacheKey}`);
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Update memory and persistent cache
    const entry: CacheEntry = {
      timestamp: now,
      data: data
    };
    cache[cacheKey] = entry;
    
    try {
      localStorage.setItem(PERSISTENT_PREFIX + cacheKey, JSON.stringify(entry));
    } catch (e) {
      console.warn('[Firestore Cache] Failed to write to localStorage (possibly quota exceeded or data too large)');
    }
    
    return data;
  } catch (error: any) {
    // If quota exceeded, try to get from memory cache or persistent cache even if expired
    const isQuotaError = error.message?.includes('Quota exceeded') || 
                        error.message?.includes('quota') || 
                        error.code === 'resource-exhausted';
                        
    if (isQuotaError) {
      console.warn(`[Firestore Cache] Quota exceeded for ${cacheKey}, attempting to return stale cache or SDK cache.`);
      
      // Return memory cache even if expired
      if (cache[cacheKey]) {
        console.log(`[Firestore Cache] Returning stale memory cache for: ${cacheKey}`);
        return cache[cacheKey].data;
      }

      // Return persistent cache even if expired
      const persistentKey = PERSISTENT_PREFIX + cacheKey;
      const stored = localStorage.getItem(persistentKey);
      if (stored) {
        try {
          const entry: CacheEntry = JSON.parse(stored);
          console.log(`[Firestore Cache] Returning stale persistent cache for: ${cacheKey}`);
          return entry.data;
        } catch (e) {}
      }
      
      try {
        const cachedSnapshot = await getDocsFromCache(q);
        return cachedSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      } catch (cacheError) {
        console.error(`[Firestore Cache] Failed to get from SDK cache:`, cacheError);
        throw error;
      }
    }
    throw error;
  }
}
