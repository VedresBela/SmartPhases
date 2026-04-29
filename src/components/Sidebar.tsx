import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  Sparkles, 
  LayoutDashboard, 
  Layout,
  User, 
  Settings, 
  LogOut,
  Moon,
  Sun,
  History,
  Layers,
  ChevronRight,
  ChevronDown,
  Plus,
  Check,
  AlertCircle,
  AlertTriangle,
  Trash2,
  Edit3,
  ArrowRight,
  PenTool,
  MessageSquare,
  Users, 
  FileText, 
  CreditCard, 
  Award, 
  Calendar, 
  BarChart3, 
  Database,
  Image as ImageIcon, 
  LayoutTemplate,
  Building,
  Mail,
  Send,
  Lightbulb
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { auth, db } from '../firebase/firebase';
import { doc, collection, addDoc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrorHandler';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { Logo } from './Logo';
import { useBrandKits } from '../BrandKitContext';
import { useAuth } from '../hooks/useAuth';
import { BADGES } from '../constants/badges';
import { BrandProfileSelectorModal } from './BrandProfileSelectorModal';

const PRESET_COLORS = [
  '#60A5FA', // blue-400 (informational highlight)
  '#10b981', // emerald-500
  '#f59e0b', // amber-500
  '#ef4444', // red-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
  '#06b6d4', // cyan-500
  '#f97316', // orange-500
  '#14b8a6', // teal-500
  '#A78BFA', // violet-400 (AI highlight)
];

export const SidebarContent = ({ onItemClick }: { onItemClick?: () => void }) => {
  const { theme, setTheme } = useTheme();
  const { isAdmin, isBugAdmin, profile } = useAuth();
  const [isBrandSelectorOpen, setIsBrandSelectorOpen] = useState(false);
  const [expandedGroup, setExpandedGroup] = useState<string | null>('Tartalom');
  const location = useLocation();

  const { brandKits, activeBrandKitId, setActiveBrandKitId, activeBrandKit, deleteBrandKit } = useBrandKits();
  const { user } = useAuth();

  const credits = profile?.credits ?? 0;
  const packageCredits = profile?.packageCredits ?? 100;
  const role = profile?.role || 'user';
  const planId = profile?.planId || 'starter';
  const unlockedBadges = profile?.unlockedBadges || [];

  const getComplementaryColor = (hex: string) => {
    if (!hex || hex.length < 7) return "#0F2E48";
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const compR = (255 - r).toString(16).padStart(2, "0");
    const compG = (255 - g).toString(16).padStart(2, "0");
    const compB = (255 - b).toString(16).padStart(2, "0");
    return `#${compR}${compG}${compB}`;
  };

  const getContrastColor = (hexcolor: string) => {
    if (!hexcolor) return "#0F2E48";
    const r = parseInt(hexcolor.slice(1, 3), 16);
    const g = parseInt(hexcolor.slice(3, 5), 16);
    const b = parseInt(hexcolor.slice(5, 7), 16);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 128 ? "#0F2E48" : "#ffffff";
  };

  const isDynamicPage = ['/dashboard', '/analytics', '/calendar', '/history'].includes(location.pathname);
  const brandColor = activeBrandKit?.color;
  
  const sidebarBgColor = isDynamicPage && brandColor 
    ? (theme === 'dark' ? getComplementaryColor(brandColor) : brandColor)
    : undefined;

  const sidebarTextColor = sidebarBgColor ? getContrastColor(sidebarBgColor) : undefined;

  useEffect(() => {
    // REDUNDANT LISTENER REMOVED - Using profile from useAuth()
  }, []);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      toast.success('Sikeres kijelentkezés');
      
      // Clear any app-specific local state if needed
      // Force a full refresh to the landing page to reset all contexts/hooks
      window.location.replace('/');
      
      if (onItemClick) onItemClick();
    } catch (error) {
      toast.error('Hiba a kijelentkezéskor');
    }
  };

  const toggleGroup = (groupLabel: string) => {
    setExpandedGroup(prev => prev === groupLabel ? null : groupLabel);
  };

  const navItems = (isAdmin && !isBugAdmin)
    ? [
        { icon: LayoutDashboard, label: 'Áttekintés', path: '/admin' },
        { icon: Users, label: 'Felhasználók', path: '/admin/users' },
        { icon: FileText, label: 'Posztok', path: '/admin/posts' },
        { icon: MessageSquare, label: 'Hibajegyek', path: '/admin/tickets' },
        { icon: AlertTriangle, label: 'Bugok', path: '/admin/bugs' },
        { icon: CreditCard, label: 'Tranzakciók', path: '/admin/transactions' },
        { icon: Database, label: 'Migráció', path: '/admin/migration' },
        { icon: Layers, label: 'Brand Profilok', path: '/admin/brand-profiles' },
        { icon: Mail, label: 'E-mail Sablonok', path: '/admin/email-templates' },
        { icon: Send, label: 'E-mail Kampány', path: '/admin/email-campaign' },
        { icon: User, label: 'Profil & Beállítások', path: '/profile', isProfile: true },
      ]
    : [
        {
          icon: LayoutDashboard,
          label: 'Tartalom',
          subItems: [
            { icon: LayoutDashboard, label: 'Tartalomgenerálás', path: '/dashboard' },
            { icon: Calendar, label: 'Tartalomnaptár', path: '/calendar' },
          ]
        },
        {
          icon: BarChart3,
          label: 'Teljesítmény',
          subItems: [
            { icon: BarChart3, label: 'Analitika', path: '/analytics' },
            { icon: Award, label: 'Jelvények', path: '/badges' },
          ]
        },
        {
          icon: Layers,
          label: 'Brand',
          subItems: [
            { icon: Layers, label: 'Brand Profilok', path: '/brand-profiles' },
            { icon: LayoutTemplate, label: 'Kampány sablonok', path: '/templates' },
            { icon: ImageIcon, label: 'Média Könyvtár', path: '/assets' },
          ]
        },
        {
          icon: Lightbulb,
          label: 'Tudástár',
          subItems: [
            { icon: Layout, label: 'Platform választó', path: '/guide' },
            { icon: Sparkles, label: 'Tippek és Trükkök', path: '/tips' },
          ]
        },
        {
          icon: User,
          label: 'Fiók',
          subItems: [
            { icon: User, label: 'Profil & Beállítások', path: '/profile', isProfile: true },
            { icon: Users, label: 'Szervezet', path: '/workspaces' },
            ...(isAdmin || planId === 'enterprise' ? [{ icon: MessageSquare, label: 'Dedikált ügyfélszolgálat', path: '/support' }] : []),
          ]
        },
        ...(isBugAdmin ? [{
          icon: AlertTriangle,
          label: 'Fejlesztés',
          subItems: [
            { icon: AlertTriangle, label: 'Bugok', path: '/admin/bugs' }
          ]
        }] : [])
      ];

  const latestBadge = unlockedBadges.length > 0 
    ? BADGES.find(b => b.id === [...unlockedBadges].sort((a, b) => new Date(b.unlockedAt).getTime() - new Date(a.unlockedAt).getTime())[0].id)
    : null;

  return (
    <div className="flex flex-col h-full overflow-hidden transition-colors duration-500">
      <div className="px-6 py-10 flex justify-center shrink-0">
        <Logo className="w-full h-auto object-contain transition-all duration-500" />
      </div>

      {(role !== 'admin' || isBugAdmin) && (
        <div className="px-6 pb-6 shrink-0">
          {/* Credit Counter */}
          <div 
            className={`p-5 rounded-3xl shadow-xl border transition-all duration-500 ${sidebarBgColor ? '' : 'bg-white/5 dark:bg-[#0F2E48]/20 border-white/10'}`}
            style={sidebarBgColor ? { backgroundColor: sidebarBgColor, borderColor: 'rgba(255,255,255,0.1)' } : {}}
          >
            <div className="flex items-center justify-between mb-1">
              <span className={`text-[10px] font-black uppercase tracking-widest ${sidebarBgColor ? (sidebarTextColor === '#ffffff' ? 'text-white/80' : 'text-[#0F2E48]/80') : 'text-primary/80'}`}>
                Kreditek
              </span>
              <span className={`text-xs font-black ${sidebarBgColor ? (sidebarTextColor === '#ffffff' ? 'text-white' : 'text-[#0F2E48]') : 'text-foreground'}`}>
                {credits !== null && packageCredits !== null 
                  ? `${new Intl.NumberFormat('hu-HU', { style: 'decimal', minimumFractionDigits: 0 }).format(credits)} / ${new Intl.NumberFormat('hu-HU', { style: 'decimal', minimumFractionDigits: 0 }).format(packageCredits)}` 
                  : '...'}
              </span>
            </div>

            {activeBrandKit && (
              <div className={`mb-3 text-[10px] font-bold uppercase tracking-tight opacity-60 ${sidebarTextColor === '#ffffff' ? 'text-white' : 'text-[#0F2E48]'}`}>
                Profil: {activeBrandKit.name}
              </div>
            )}

            <div className={`h-2 rounded-full overflow-hidden p-0.5 shadow-inner ${sidebarBgColor ? (sidebarTextColor === '#ffffff' ? 'bg-white/20' : 'bg-[#0F2E48]/20') : 'bg-[#0F2E48]/10 dark:bg-white/5'}`}>
              <div 
                className={`h-full rounded-full transition-all duration-700 ${sidebarBgColor ? (sidebarTextColor === '#ffffff' ? 'bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)]' : 'bg-[#0F2E48] shadow-[0_0_15px_rgba(15,46,72,0.3)]') : 'bg-primary'}`} 
                style={{ width: `${credits !== null && packageCredits !== null ? Math.min(100, (credits / packageCredits) * 100) : 0}%` }}
              />
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 px-4 py-2 space-y-2 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          if (item.subItems) {
            const isExpanded = expandedGroup === item.label;
            const isActiveGroup = item.subItems.some(sub => location.pathname === sub.path || location.pathname.startsWith(sub.path + '/'));
            
            return (
              <div key={item.label} className="space-y-1">
                <button
                  onClick={() => toggleGroup(item.label)}
                  className={`w-full flex items-center justify-between px-2 py-2 text-xs font-black uppercase tracking-wider transition-colors ${isActiveGroup ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  <div className="flex items-center gap-2">
                    <item.icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
                
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden space-y-1"
                    >
                      {item.subItems.map(subItem => (
                        <NavLink
                          key={subItem.path}
                          to={subItem.path}
                          onClick={onItemClick}
                          className={({ isActive }) => `
                            flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold transition-all text-sm relative group
                            ${isActive 
                              ? 'bg-primary/10 text-primary shadow-sm border border-primary/20 backdrop-blur-sm' 
                              : 'text-muted-foreground hover:bg-white/40 dark:hover:bg-white/5 hover:text-foreground'
                            }
                          `}
                        >
                          {({ isActive }) => (
                            <>
                              {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" />}
                              <subItem.icon className="w-4 h-4" />
                              <span>{subItem.label}</span>
                            </>
                          )}
                        </NavLink>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          }

          return (
            <NavLink
              key={item.path}
              to={item.path!}
              onClick={onItemClick}
              className={({ isActive }) => `
                flex items-center justify-between px-3 py-2.5 rounded-xl font-bold transition-all text-sm relative group
                ${isActive 
                  ? 'bg-primary/10 text-primary shadow-sm border border-primary/20 backdrop-blur-sm' 
                  : 'text-muted-foreground hover:bg-white/40 dark:hover:bg-white/5 hover:text-foreground'
                }
              `}
            >
              {({ isActive }) => (
                <>
                  {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" />}
                  <div className="flex items-center gap-3">
                    <item.icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </div>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-6 border-t border-border space-y-4 shrink-0 mt-auto">
        <button
          onClick={() => {
            setTheme(theme === 'dark' ? 'light' : 'dark');
            if (onItemClick) onItemClick();
          }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-sm transition-colors text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-5 h-5" />
              <span>Világos mód</span>
            </>
          ) : (
            <>
              <Moon className="w-5 h-5" />
              <span>Sötét mód</span>
            </>
          )}
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-sm text-red-600 hover:bg-red-50 dark:text-red-500 dark:hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Kijelentkezés</span>
        </button>
      </div>

      <BrandProfileSelectorModal 
        isOpen={isBrandSelectorOpen} 
        onClose={() => setIsBrandSelectorOpen(false)} 
      />
    </div>
  );
};

export const Sidebar = () => {
  const { activeBrandKit, activeBrandKitId } = useBrandKits();
  const location = useLocation();
  const { theme } = useTheme();

  const getComplementaryColor = (hex: string) => {
    if (!hex || hex.length < 7) return "#0F2E48";
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const compR = (255 - r).toString(16).padStart(2, "0");
    const compG = (255 - g).toString(16).padStart(2, "0");
    const compB = (255 - b).toString(16).padStart(2, "0");
    return `#${compR}${compG}${compB}`;
  };

  const isDynamicPage = ['/dashboard', '/analytics', '/calendar', '/history'].includes(location.pathname);
  const brandColor = activeBrandKit?.color;
  
  const sidebarBgColor = isDynamicPage && brandColor 
    ? (theme === 'dark' ? getComplementaryColor(brandColor) : brandColor)
    : undefined;

  return (
    <aside 
      className="hidden lg:flex w-72 backdrop-blur-3xl border-r transition-colors duration-500 flex-col h-screen sticky top-0 z-50 bg-white/10 dark:bg-[#0F2E48]/10 border-white/10"
    >
      <SidebarContent />
    </aside>
  );
};
