import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { useTheme } from 'next-themes';

interface LogoProps {
  className?: string;
  forceVariant?: 'white' | 'colour';
}

// Fallback base64 logos (placeholders if Firestore is empty)
const FALLBACK_LOGOS = {
  white: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=', // Transparent 1x1
  colour: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII='
};

// Cache to store logo data to avoid redundant Firestore reads
const logoCache: Record<string, string> = {};
let logoFetchPromises: Record<string, Promise<string> | null> = {
  white: null,
  colour: null
};

export const Logo: React.FC<LogoProps> = ({ className, forceVariant }) => {
  const { resolvedTheme } = useTheme();
  const [logoData, setLogoData] = useState<string>(FALLBACK_LOGOS.colour);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const variant = forceVariant || (resolvedTheme === 'dark' ? 'white' : 'colour');

  useEffect(() => {
    if (!mounted) return;

    const fetchLogo = async () => {
      // Check cache first
      if (logoCache[variant]) {
        setLogoData(logoCache[variant]);
        setLoading(false);
        return;
      }

      // Check if a fetch is already in progress
      if (logoFetchPromises[variant]) {
        try {
          const data = await logoFetchPromises[variant];
          setLogoData(data);
        } catch (error) {
          setLogoData(FALLBACK_LOGOS[variant]);
        } finally {
          setLoading(false);
        }
        return;
      }

      // Start new fetch and store promise
      logoFetchPromises[variant] = (async () => {
        try {
          const logoDoc = await getDoc(doc(db, 'assets', `logo-${variant}`));
          let data = FALLBACK_LOGOS[variant];
          if (logoDoc.exists()) {
            data = logoDoc.data().data;
          } else {
            console.warn(`Logo variant ${variant} not found in Firestore. Using fallback.`);
          }
          logoCache[variant] = data;
          return data;
        } catch (error: any) {
          if (!error.message?.includes('Quota exceeded')) {
            console.error('Error fetching logo from Firestore:', error);
          }
          throw error;
        } finally {
          logoFetchPromises[variant] = null;
        }
      })();

      try {
        const data = await logoFetchPromises[variant];
        setLogoData(data);
      } catch (e) {
        setLogoData(FALLBACK_LOGOS[variant]);
      } finally {
        setLoading(false);
      }
    };

    fetchLogo();
  }, [variant, mounted]);

  if (!mounted) return <div className={className} />;

  return (
    <img 
      src={logoData} 
      alt="SmartPhases Logo" 
      className={`${className} transition-opacity duration-300 ${loading ? 'opacity-0' : 'opacity-100'}`}
      referrerPolicy="no-referrer"
    />
  );
};
