import React, { useState, useEffect, useMemo, useRef } from "react";
import { useTheme } from "next-themes";
import demoPostsData from '../constants/photography_demo_posts.json';
import { useNavigate, useSearchParams } from "react-router-dom";
import { createPortal } from "react-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import {
  History,
  Search,
  RefreshCw,
  ChevronRight,
  Copy,
  ArrowRight,
  Facebook,
  Instagram,
  Linkedin,
  Globe,
  Trash2,
  Calendar,
  Filter,
  X,
  Edit2,
  Eye,
  Save,
  Loader2,
  Award,
  Brain,
  MessageSquare,
  Image as ImageIcon,
  Upload,
  Sparkles,
  ChevronLeft,
  LayoutGrid,
  AlertTriangle,
  AlertCircle,
  Clock,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  collection,
  query,
  orderBy,
  deleteDoc,
  doc,
  setDoc,
  updateDoc,
  getDocs,
  getDoc,
  limit,
  collectionGroup,
  where,
  startAfter,
  QueryDocumentSnapshot,
  getCountFromServer,
  arrayUnion
} from "firebase/firestore";
import { db, auth } from "../firebase/firebase";
import { useAuth } from "../hooks/useAuth";
import { useBrandKits } from "../BrandKitContext";
import { GeneratedContent, Platform, CarouselSlide } from "../types";
import { syncCalendarSummary } from "../utils/calendarSummary";
import { CalendarCard } from "../components/CalendarCard";
import {
  handleFirestoreError,
  OperationType,
} from "../utils/firestoreErrorHandler";
import { marked } from "marked";
import DOMPurify from "dompurify";
import { ensureContentPackage } from "../utils/contentRenderer";
import toast from "react-hot-toast";
import { ChatModal } from "../components/ChatModal";
import { SmartStrategistChat } from "../components/SmartStrategistChat";
import { generateAIText, generateAIImage } from "../utils/aiUtils";
import { resizeImage } from "../utils/imageUtils";
import { calculateCredits, deductCredits, PRICING, CreditCostResult } from "../utils/creditManager";
import { increment, serverTimestamp, addDoc } from "firebase/firestore";
import { DndContext, DragOverlay, closestCenter, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from "../components/ui/popover";
import { Calendar as CalendarUI } from "../components/ui/calendar";
import { format, parseISO } from "date-fns";
import { hu } from "date-fns/locale";
import { DateRange } from "react-day-picker";
import { cn } from "../lib/utils";

import { BugDiagnosisModal } from "../components/BugDiagnosisModal";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  headerActions?: React.ReactNode;
  metadata?: React.ReactNode;
  footer?: React.ReactNode;
}

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  icon,
  headerActions,
  metadata,
  footer,
}: ModalProps) => {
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
          <div className="w-full max-w-7xl pointer-events-auto">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 0 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 0 }}
              className="relative w-full glass-card border border-white/10 rounded-[40px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col max-h-[95vh] pointer-events-auto"
            >
              <div className="p-8 border-b border-[#0F2E48]/5 dark:border-white/5 flex items-center justify-between bg-[#0F2E48]/5 dark:bg-[#0F2E48]/20 backdrop-blur-xl">
                <div className="flex items-center gap-4">
                  {icon && (
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center  text-primary">
                      {icon}
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl font-black text-foreground tracking-tight">
                      {title}
                    </h3>
                    {metadata ? (
                      <div className="mt-2">{metadata}</div>
                    ) : (
                      <p className="text-sm text-muted-foreground font-medium">
                        Módosítsd a szöveget
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {headerActions}
                  <button
                    onClick={onClose}
                    className="p-3 hover:bg-accent rounded-lg text-muted-foreground transition-all hover:rotate-90 active:scale-[0.98]"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
                {children}
              </div>
              {footer && (
                <div className="p-6 border-t border-border bg-muted/30">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

import { ImageModal } from "../components/ImageModal";

const EMPTY_ARRAY: any[] = [];

function DraggableCalendarItem({ item, onClick, getPlatformIcon }: any) {
  const isPublished = item.status === "posztolva" || item.status === "published" || item.status === "approved";
  const isScheduled = item.status === "időzítve";
  
  const displayImage = item.imageUrl || item.image || (item.slides && item.slides.length > 0 ? item.slides[0].image : null);
  
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: item.id,
    data: { item },
    disabled: isPublished
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.3 : 1,
    cursor: isDragging ? 'grabbing' : (isPublished ? 'pointer' : 'grab'),
    zIndex: isDragging ? 999 : 'auto'
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(isPublished ? {} : listeners)}
      {...(isPublished ? {} : attributes)}
      className="mb-1.5 touch-none group/post"
    >
      <button
        onClick={(e) => { 
          e.stopPropagation(); 
          onClick(); 
        }}
        className={`w-full text-left p-2 rounded-xl border-t border-l transition-all flex items-center gap-3 overflow-hidden shadow-sm backdrop-blur-md
          ${isPublished 
            ? 'bg-green-50/80 dark:bg-green-500/5 border-green-500/10 hover:bg-green-100 hover:border-green-500/30' 
            : isScheduled
              ? 'bg-blue-50/80 dark:bg-blue-500/5 border-blue-500/10 hover:bg-blue-100 hover:border-blue-500/30'
              : 'bg-white/90 dark:bg-white/5 border-white/20 dark:border-white/10 hover:bg-white dark:hover:bg-white/10 hover:border-primary/40'
          }`}
      >
        {displayImage ? (
           <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 shadow-sm ring-1 ring-white/20">
              <img 
                src={displayImage} 
                alt="Thumbnail" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
           </div>
        ) : (
          <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center transition-colors ${
            isPublished ? 'bg-green-500/10 text-green-600' : isScheduled ? 'bg-blue-500/10 text-blue-600' : 'bg-primary/10 text-primary'
          }`}>
            {getPlatformIcon(item.platform)}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1 mb-0.5">
             <span className="text-[8px] font-black uppercase tracking-widest opacity-40 group-hover/post:opacity-60 transition-opacity">
                {item.platform}
             </span>
             <div className={`w-1 h-1 rounded-full ${isPublished ? 'bg-green-500' : isScheduled ? 'bg-blue-500 animate-pulse' : 'bg-amber-500'}`} />
          </div>
          <p className={`text-[10px] font-bold truncate leading-tight transition-colors ${
            isPublished ? 'text-green-900 dark:text-green-100' : 'text-foreground'
          }`}>
            {item.titleSnippet || item.title || item.plainText || ensureContentPackage(item.content).plain.substring(0, 25)}
          </p>
        </div>
      </button>
    </div>
  );
}

export function HistoryComponent({
  adminMode = false,
  adminPosts = EMPTY_ARRAY,
  adminUsers = EMPTY_ARRAY,
  adminBrandKits = EMPTY_ARRAY,
  onAdminPostUpdate,
  onAdminPostDelete,
  isEmbedded = false,
  forceViewMode,
  isCalendarPage = false,
}: {
  adminMode?: boolean;
  adminPosts?: any[];
  adminUsers?: any[];
  adminBrandKits?: any[];
  onAdminPostUpdate?: (post: any) => void;
  onAdminPostDelete?: (postId: string) => void;
  isEmbedded?: boolean;
  forceViewMode?: "grid" | "calendar";
  isCalendarPage?: boolean;
}) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, profile, isAdmin } = useAuth();
  const { activeBrandKitId, brandKits, activeBrandKit, setTempActiveBrandKitId } = useBrandKits();
  const { theme } = useTheme();

  const profileData = profile;
  const [history, setHistory] = useState<GeneratedContent[]>([]);

  const wrappedGenerateAIImage = async (
    prompt: string,
    aspectRatio: string = "1:1",
  ) => {
    return generateAIImage(prompt, aspectRatio, user?.uid, activeBrandKit?.id);
  };

  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);
  const [reportingItem, setReportingItem] = useState<GeneratedContent | null>(null);
  const [isBugDiagnosisModalOpen, setIsBugDiagnosisModalOpen] = useState(false);

  const handleReportError = (item: GeneratedContent) => {
    setReportingItem(item);
    setIsBugDiagnosisModalOpen(true);
  };

  const [filterPlatform, setFilterPlatform] = useState<Platform | "all">("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterBrandKitId, setFilterBrandKitId] = useState<string>("all");

  useEffect(() => {
    // Override sidebar color to match current page filter
    setTempActiveBrandKitId(filterBrandKitId);
    
    return () => {
      // Clear temp state on leave
      setTempActiveBrandKitId(null);
    };
  }, [filterBrandKitId, setTempActiveBrandKitId]);
  const [filterUserId, setFilterUserId] = useState<string>("all");
  const [filterCampaign, setFilterCampaign] = useState<string>("all");
  const [brandSpecificStats, setBrandSpecificStats] = useState<{ [key: string]: { [key in Platform]?: number } }>({});
  const [filterDateFrom, setFilterDateFrom] = useState<string>("");
  const [filterDateTo, setFilterDateTo] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isMoreLoading, setIsMoreLoading] = useState(false);
  const isFetchingRef = useRef(false);
  const [lastDocs, setLastDocs] = useState<Record<string, QueryDocumentSnapshot | null>>({});
  const [hasMore, setHasMore] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "calendar">(
    forceViewMode === "calendar" ? "calendar" : "grid"
  );
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const [activeId, setActiveId] = useState<string | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = async (event: any) => {
    setActiveId(null);
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
       const dropDateStr = over.id;
       if (dropDateStr === 'empty-day') return;

       const item = active.data.current?.item;
       if (item) {
          const dropDate = new Date(dropDateStr);
          const today = new Date();
          today.setHours(0,0,0,0);

          if (dropDate < today) {
            toast.error('Múltbéli dátumra nem ütemezheted be a posztot!');
            return;
          }

          // Pre-set the time from existing if any
          const originalDateStr = item.scheduledAt || item.publishedAt || item.createdAt;
          if (originalDateStr) {
             const originalDate = originalDateStr?.toDate ? originalDateStr.toDate() : new Date(originalDateStr);
             dropDate.setHours(originalDate.getHours() || 12);
             dropDate.setMinutes(originalDate.getMinutes() || 0);
          } else {
             dropDate.setHours(12);
             dropDate.setMinutes(0);
          }

          setItemToSchedule(item);
          
          // Format for datetime-local
          const pad = (n: number) => n.toString().padStart(2, '0');
          const dtString = `${dropDate.getFullYear()}-${pad(dropDate.getMonth() + 1)}-${pad(dropDate.getDate())}T${pad(dropDate.getHours())}:${pad(dropDate.getMinutes())}`;
          
          setScheduleDateTime(dtString);
          setIsSchedulingModalOpen(true);
       }
    }
  };

  const handleScheduleConfirm = async () => {
    if (!itemToSchedule) return;
    
    setIsSaving(true);
    try {
      const targetUserId = adminMode ? (itemToSchedule as any).userId : user?.uid;
      const targetBrandKitId = itemToSchedule.brandKitId;
      const path = `users/${targetUserId}/brandKits/${targetBrandKitId}/${itemToSchedule.platform}`;
      
      const newScheduledAt = new Date(scheduleDateTime).toISOString();
      const newStatus = (itemToSchedule.status === "piszkozat" || itemToSchedule.status === "draft") ? "időzítve" : itemToSchedule.status;

      await updateDoc(doc(db, path, itemToSchedule.id), {
        scheduledAt: newScheduledAt,
        status: newStatus
      });

      const updatedItem = {
        ...itemToSchedule, 
        scheduledAt: newScheduledAt, 
        status: newStatus
      };

      await syncCalendarSummary(targetUserId, targetBrandKitId, itemToSchedule.id, updatedItem);

      setHistory(prev => prev.map(p => p.id === itemToSchedule.id ? updatedItem : p));

      toast.success('Bejegyzés sikeresen ütemezve!');
      setIsSchedulingModalOpen(false);
      setItemToSchedule(null);
    } catch(e) {
      console.error(e);
      toast.error('Hiba történt az ütemezés során.');
    } finally {
      setIsSaving(false);
    }
  };

  const activeItem = useMemo(() => {
    return activeId ? history.find(i => i.id === activeId) : null;
  }, [activeId, history]);

  useEffect(() => {
    const postId = searchParams.get("postId");
    if (postId) {
      setSearchQuery(postId);
    }
  }, [searchParams]);

  const filteredBrandKitForBg = useMemo(() => {
    if (filterBrandKitId !== "all") {
      const kitsToSearch = adminMode ? adminBrandKits : brandKits;
      return kitsToSearch.find((kit) => kit.id === filterBrandKitId) || null;
    }
    return null;
  }, [filterBrandKitId, brandKits, adminBrandKits, adminMode]);

  const brandColor = filteredBrandKitForBg
    ? filteredBrandKitForBg.color || "#3b82f6"
    : undefined;

  const hexToRgba = (hex: string, alpha: number) => {
    if (!hex || hex.length < 7) return undefined;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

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

  const sectionBgColor =
    !isEmbedded && brandColor
      ? theme === "dark"
        ? getComplementaryColor(brandColor)
        : brandColor
      : undefined;

  const sectionTextColor =
    !isEmbedded && sectionBgColor
      ? getContrastColor(sectionBgColor)
      : undefined;

  // Edit state
  const [editingItem, setEditingItem] = useState<GeneratedContent | null>(null);
  const [isStrategistOpen, setIsStrategistOpen] = useState(false);
  const [activeRightTab, setActiveRightTab] = useState<"image" | "research">(
    "image",
  );
  const [parsedResearch, setParsedResearch] = useState<string>("");

  useEffect(() => {
    const parseResearch = async () => {
      if (editingItem?.researchContent) {
        const html = await marked.parse(editingItem.researchContent);
        setParsedResearch(html);
      } else {
        setParsedResearch("");
      }
    };
    parseResearch();
  }, [editingItem?.researchContent]);
  const [itemToDelete, setItemToDelete] = useState<GeneratedContent | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [editContent, setEditContent] = useState("");
  const [editImage, setEditImage] = useState<string | null>(null);
  const [editImages, setEditImages] = useState<string[]>([]);
  const [editStatus, setEditStatus] =
    useState<GeneratedContent["status"]>("piszkozat");
  const [editScheduledAt, setEditScheduledAt] = useState<string>("");
  const [editSlides, setEditSlides] = useState<CarouselSlide[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [chatItem, setChatItem] = useState<GeneratedContent | null>(null);
  const [isSchedulingModalOpen, setIsSchedulingModalOpen] = useState(false);
  const [itemToSchedule, setItemToSchedule] = useState<GeneratedContent | null>(null);
  const [scheduleDateTime, setScheduleDateTime] = useState("");

  // AI Generation state
  const [isGeneratingText, setIsGeneratingText] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generationStep, setGenerationStep] = useState<string | null>(null);
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageSource, setImageSource] = useState<"upload" | "ai">("ai");

  // Pagination trigger state
  const [loadMoreTrigger, setLoadMoreTrigger] = useState(0);

  const [isLoadingStats, setIsLoadingStats] = useState(false);

  const getTotalPostCount = () => {
    if (adminMode && filterBrandKitId === "all") return adminPosts.length;
    
    // Check if we have cached stats for current filter combination
    const cacheKey = `${filterBrandKitId}_${filterPlatform}_${filterCampaign}`;
    const cachedStats = brandSpecificStats[cacheKey];
    
    // Use cachedStats if available, as it's the result of getCountFromServer (most accurate)
    if (cachedStats) {
      return Object.values(cachedStats).reduce((acc, curr) => (acc as number) + (Number(curr) || 0), 0) as number;
    }

    // If we are currently loading fresh stats, don't show the stale fallback yet or show a placeholder
    if (isLoadingStats) return "...";

    // Fallback for brand selection without campaign filter
    if (filterBrandKitId !== "all") {
      const selectedBrand = brandKits.find(k => k.id === filterBrandKitId);
      const statsToUse = selectedBrand?.postStats;
      
      if (statsToUse) {
        if (filterPlatform !== "all") {
          return (statsToUse as any)[filterPlatform] || 0;
        }
        return Object.values(statsToUse).reduce((acc, curr) => (acc as number) + (Number(curr) || 0), 0) as number;
      }
    }

    // Global fallback to user profile stats (only if we are not still loading)
    if (profile?.postStats) {
      if (filterPlatform !== "all") {
        return (profile.postStats as any)[filterPlatform] || 0;
      }
      return Object.values(profile.postStats).reduce((acc, curr) => (acc as number) + (Number(curr) || 0), 0) as number;
    }

    return filteredHistory.length; 
  };

  const availableCampaigns = useMemo(() => {
    const campaignsSet = new Set<string>();
    
    // 1. Add from BrandKits metadata (this covers all posts even if not loaded in history)
    if (filterBrandKitId !== "all") {
      const brand = brandKits.find(k => k.id === filterBrandKitId);
      if (brand?.campaigns && Array.isArray(brand.campaigns)) {
        brand.campaigns.forEach(c => campaignsSet.add(c));
      }
    } else {
      // If all brands selected, collect from all brands
      brandKits.forEach(brand => {
        if (brand.campaigns && Array.isArray(brand.campaigns)) {
          brand.campaigns.forEach(c => campaignsSet.add(c));
        }
      });
    }

    // 2. Fallback: Add from currently loaded history (in case metadata is legacy)
    history.forEach((item) => {
      if (
        item.campaignTitle && 
        (filterBrandKitId === "all" || item.brandKitId === filterBrandKitId)
      ) {
        campaignsSet.add(item.campaignTitle);
      }
    });

    return Array.from(campaignsSet).sort();
  }, [history, filterBrandKitId, brandKits]);

  // Effect to fetch missing brand stats or filtered count
  useEffect(() => {
    if (!user || adminMode) return;
    
    const fetchBrandStats = async () => {
      setIsLoadingStats(true);
      // If filtering by campaign, we ALWAYS need a fresh count for that specific filter
      const isCampaignFiltered = filterCampaign !== "all";
      
      const brand = filterBrandKitId !== "all" ? brandKits.find(k => k.id === filterBrandKitId) : null;
      
      // If no campaign filter and we already have stats, we can potentially skip
      const missingCampaignsData = brand && (!brand.campaigns || brand.campaigns.length === 0);
      
      let shouldSkip = false;
      if (!isCampaignFiltered) {
        if (filterBrandKitId !== "all") {
          // Specific brand stats
          shouldSkip = !!(brand?.postStats && Object.keys(brand.postStats).length > 0 && !missingCampaignsData);
        } else if (filterPlatform === "all") {
          // Global stats
          shouldSkip = !!(profile?.postStats && Object.keys(profile.postStats).length > 0);
        }
      }
      
      const platforms: Platform[] = filterPlatform === "all" 
        ? ["facebook", "instagram", "linkedin", "wordpress"]
        : [filterPlatform as Platform];
        
      const newStats: { [key in Platform]?: number } = {};
      
      try {
        if (shouldSkip) {
          setIsLoadingStats(false);
          return;
        }

        // Discovery Logic: If brand is selected but campaigns list is missing, scan for them!
        if (filterBrandKitId !== "all" && brand && (!brand.campaigns || brand.campaigns.length === 0)) {
          const discoveredCampaigns = new Set<string>();
          for (const p of ["facebook", "instagram", "linkedin", "wordpress"] as Platform[]) {
            const pRef = collection(db, `users/${user.uid}/brandKits/${filterBrandKitId}/${p}`);
            const qC = query(pRef, where("isCampaignPost", "==", true), limit(20));
            const snapC = await getDocs(qC);
            snapC.docs.forEach(doc => {
              const cTitle = doc.data().campaignTitle;
              if (cTitle) discoveredCampaigns.add(cTitle);
            });
          }
          if (discoveredCampaigns.size > 0) {
            const currentCampaigns = brand.campaigns || [];
            const hasNew = Array.from(discoveredCampaigns).some(c => !currentCampaigns.includes(c));
            
            if (hasNew) {
              const brandRef = doc(db, 'users', user.uid, 'brandKits', filterBrandKitId);
              await updateDoc(brandRef, {
                campaigns: arrayUnion(...Array.from(discoveredCampaigns))
              });
            }
          }
        }

        for (const p of platforms) {
          let q;
          
          if (filterBrandKitId !== "all") {
            const path = `users/${user.uid}/brandKits/${filterBrandKitId}/${p}`;
            const ref = collection(db, path);
            let constraints = [];
            if (isCampaignFiltered) {
              constraints.push(where("campaignTitle", "==", filterCampaign));
            }
            q = query(ref, ...constraints);
            const countSnapshot = await getCountFromServer(q);
            newStats[p] = countSnapshot.data().count;
          } else {
            // Reliable Global Count without requiring collectionGroup index:
            // Iterate through every brand kit manually
            let platformTotal = 0;
            const kitsToCount = brandKits.filter(kit => kit.id);
            for (const kit of kitsToCount) {
               const path = `users/${user.uid}/brandKits/${kit.id}/${p}`;
               const ref = collection(db, path);
               let constraints = [];
               if (isCampaignFiltered) {
                 constraints.push(where("campaignTitle", "==", filterCampaign));
               }
               const qAll = query(ref, ...constraints);
               try {
                 const countSnap = await getCountFromServer(qAll);
                 platformTotal += countSnap.data().count;
               } catch (e) {
                 // ignore paths that might fail silently
               }
            }
            newStats[p] = platformTotal;
          }
        }
        
        const cacheKey = `${filterBrandKitId}_${filterPlatform}_${filterCampaign}`;
        setBrandSpecificStats(prev => ({
          ...prev,
          [cacheKey]: newStats
        }));

        // Persist back to BrandKit doc if missing and not campaign-filtered
        if (!isCampaignFiltered && filterBrandKitId !== "all" && brand) {
          const currentStats = brand.postStats || {};
          const hasChanged = Object.keys(newStats).some(k => newStats[k as Platform] !== (currentStats as any)[k]);
          
          if (hasChanged) {
            const brandRef = doc(db, 'users', user.uid, 'brandKits', filterBrandKitId);
            await updateDoc(brandRef, {
              postStats: newStats
            });
          }
        }

        // Sync global profile stats if in "all" brands mode and no other filters
        if (filterBrandKitId === "all" && !isCampaignFiltered && filterPlatform === "all" && profile) {
          const currentStats = profile.postStats || {};
          const hasChanged = Object.keys(newStats).some(k => newStats[k as Platform] !== (currentStats as any)[k]);
          
          if (hasChanged) {
            const userRef = doc(db, 'users', user.uid);
            await updateDoc(userRef, {
              postStats: newStats
            });
          }
        }
      } catch (e) {
        console.error("Failed to fetch brand stats", e);
      } finally {
        setIsLoadingStats(false);
      }
    };

    fetchBrandStats();
  }, [user, filterBrandKitId, filterPlatform, filterCampaign, brandKits.length, adminMode]);

  useEffect(() => {
    const fetchHistory = async (isAppend = false) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;

      // If we are in admin mode AND filter is set to "all", we use the provided adminPosts
      if (adminMode && filterBrandKitId === "all") {
        setHistory(adminPosts);
        setIsLoading(false);
        setHasMore(false);
        isFetchingRef.current = false;
        return;
      }

      const userIdToUse = adminMode 
        ? (filterBrandKitId !== "all" ? adminBrandKits.find(k => k.id === filterBrandKitId)?.userId : null)
        : user?.uid;

      if (!userIdToUse && !adminMode) {
        setIsLoading(false);
        setHasMore(false);
        return;
      }

      if (!isAppend) {
        setIsLoading(true);
        setHistory([]);
        setLastDocs({});
      } else {
        setIsMoreLoading(true);
      }

      const platforms: Platform[] = filterPlatform === "all" 
        ? ["facebook", "instagram", "linkedin", "wordpress"]
        : [filterPlatform as Platform];

      try {
        const allItems: GeneratedContent[] = [];
        const newLastDocs: Record<string, QueryDocumentSnapshot | null> = { ...lastDocs };
        const now = new Date().getTime();

        // If a specific brand is selected, we fetch from that path
        if (filterBrandKitId !== "all" || adminMode) {
          const kitsToFetch = adminMode 
            ? adminBrandKits.filter(k => k.id === filterBrandKitId)
            : brandKits.filter(k => k.id === filterBrandKitId || (filterBrandKitId === "all" && brandKits.indexOf(k) < 10)); // Increased limit but still bounded

          for (const kit of kitsToFetch) {
            if (!kit?.id) continue;
            const currentKitUserId = adminMode ? (kit as any).userId : user?.uid;
            if (!currentKitUserId) continue;

            for (const platform of platforms) {
              const path = `users/${currentKitUserId}/brandKits/${kit.id}/${platform}`;
              const ref = collection(db, path);
              
              const cursorKey = `${kit.id}_${platform}`;
              let constraints: any[] = [orderBy("createdAt", "desc"), limit(12)];
              if (filterCampaign !== "all") {
                constraints.push(where("campaignTitle", "==", filterCampaign));
              }
              if (isAppend && lastDocs[cursorKey]) {
                constraints.push(startAfter(lastDocs[cursorKey]));
              }

              let q = query(ref, ...constraints);

              const snapshot = await getDocs(q);
              if (snapshot.docs.length > 0) {
                newLastDocs[cursorKey] = snapshot.docs[snapshot.docs.length - 1];
              } else {
                newLastDocs[cursorKey] = null;
              }

              const platformItems = await Promise.all(
                snapshot.docs.map(async (docSnapshot) => {
                  const data = docSnapshot.data() as GeneratedContent;
                  let status = data.status;
                  if (status === "időzítve" && data.scheduledAt) {
                    const scheduledTime = new Date(data.scheduledAt).getTime();
                    if (scheduledTime <= now) {
                      status = "posztolva";
                      try {
                        await updateDoc(doc(db, path, docSnapshot.id), {
                          status: "posztolva",
                          publishedAt: data.scheduledAt,
                        });
                        data.publishedAt = data.scheduledAt;
                      } catch (e) {
                        console.error("Failed to update scheduled post status", e);
                      }
                    }
                  }
                  return {
                    ...data,
                    status,
                    id: docSnapshot.id,
                    brandKitId: kit.id,
                    brandKitName: kit.name,
                    platform: platform,
                    userId: currentKitUserId,
                    userEmail: adminMode ? (kit as any).userEmail : (auth.currentUser?.email || ""),
                  } as GeneratedContent;
                }),
              );
              allItems.push(...platformItems);
            }
          }
        } else {
          // If "all" brands, use collectionGroup with userId filter for efficiency and better pagination
          for (const platform of platforms) {
            const ref = collectionGroup(db, platform);
            let constraints: any[] = [
              where('userId', '==', user?.uid), 
              orderBy("createdAt", "desc"), 
              limit(12)
            ];
            
            if (filterCampaign !== "all") {
              constraints.push(where("campaignTitle", "==", filterCampaign));
            }

            const cursorKey = `group_${platform}`;
            if (isAppend && lastDocs[cursorKey]) {
              constraints.push(startAfter(lastDocs[cursorKey]));
            }

            let q = query(ref, ...constraints);

            const snapshot = await getDocs(q);
            if (snapshot.docs.length > 0) {
              newLastDocs[cursorKey] = snapshot.docs[snapshot.docs.length - 1];
            } else {
              newLastDocs[cursorKey] = null;
            }

            const platformItems = await Promise.all(snapshot.docs.map(async (docSnapshot) => {
              const data = docSnapshot.data() as GeneratedContent;
              const pathSegments = docSnapshot.ref.path.split('/');
              const brandKitId = pathSegments[3];
              let status = data.status;

              if (status === "időzítve" && data.scheduledAt) {
                const scheduledTime = new Date(data.scheduledAt).getTime();
                if (scheduledTime <= now) {
                  status = "posztolva";
                  try {
                    await updateDoc(docSnapshot.ref, {
                      status: "posztolva",
                      publishedAt: data.scheduledAt,
                    });
                    data.publishedAt = data.scheduledAt;
                  } catch (e) {
                    console.error("Failed to update status", e);
                  }
                }
              }

              return {
                ...data,
                status,
                id: docSnapshot.id,
                brandKitId: data.brandKitId || brandKitId,
                platform: platform,
                userId: user?.uid,
              } as GeneratedContent;
            }));
            allItems.push(...platformItems);
          }
        }

        const sortedItems = allItems.sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
        });

        // Limit total returned items to roughly match the request but merged
        const DEMO_POSTS = demoPostsData.posts as GeneratedContent[];
        const sortedItemsWithDemo = isAppend ? sortedItems : [...DEMO_POSTS, ...sortedItems];
        const finalBatch = isAppend ? sortedItemsWithDemo : sortedItemsWithDemo.slice(0, 12 + DEMO_POSTS.length);

        setHistory(prev => {
          const combined = isAppend ? [...prev, ...finalBatch] : finalBatch;
          // Deduplicate by platform and id to prevent key errors
          const seen = new Set<string>();
          return combined.filter(item => {
            const key = `${item.platform}-${item.id}`;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
        });
        setLastDocs(newLastDocs);
        
        // Simple heuristic for hasMore: if any platform returned a full batch
        const anyHasMore = Object.values(newLastDocs).some(val => val !== null);
        setHasMore(anyHasMore);

      } catch (error: any) {
        handleFirestoreError(error, OperationType.LIST, "history-page");
      } finally {
        setIsLoading(false);
        setIsMoreLoading(false);
        setTimeout(() => {
          isFetchingRef.current = false;
        }, 300); // Small debounce
      }
    };

    fetchHistory(loadMoreTrigger > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, brandKits, activeBrandKitId, filterBrandKitId, filterPlatform, adminMode, adminPosts, adminBrandKits, loadMoreTrigger]);

  const handleLoadMore = () => {
    setLoadMoreTrigger(prev => prev + 1);
  };

  useEffect(() => {
    setLoadMoreTrigger(0);
  }, [filterBrandKitId, filterPlatform, filterStatus, filterUserId, searchQuery, filterDateFrom, filterDateTo]);

  // Auto-update scheduled posts that have passed their time
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(() => {
      const now = new Date().getTime();
      let hasUpdates = false;

      setHistory((prev) => {
        const newHistory = prev.map((item) => {
          if (item.status === "időzítve" && item.scheduledAt) {
            const scheduledTime = new Date(item.scheduledAt).getTime();
            if (scheduledTime <= now) {
              hasUpdates = true;
              // Trigger DB update in background
              const targetUserId = adminMode ? (item as any).userId : user.uid;
              const path = `users/${targetUserId}/brandKits/${item.brandKitId}/${item.platform}`;
              
              const updatedItemStatus = {
                ...item,
                status: "posztolva",
                publishedAt: item.scheduledAt,
              } as GeneratedContent;

              updateDoc(doc(db, path, item.id), {
                status: "posztolva",
                publishedAt: item.scheduledAt,
              }).then(() => {
                syncCalendarSummary(targetUserId, item.brandKitId, item.id, updatedItemStatus);
              }).catch((err) => console.error("Auto-update failed:", err));

              return updatedItemStatus;
            }
          }
          return item;
        });

        return hasUpdates ? newHistory : prev;
      });
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [user, adminMode]);

  // Local cache for calendar mode to prevent excessive reads
  const [calendarCacheMap, setCalendarCacheMap] = useState<Record<string, GeneratedContent[]>>({});
  const [hasFetchedCalendar, setHasFetchedCalendar] = useState(false);
  const isFetchingCalendarRef = useRef(false);

  const filteredHistory = useMemo(() => {
    // Determine the source of truth based on view mode
    const calendarCache = Object.values(calendarCacheMap).flat();
    const sourceData = viewMode === "calendar" && hasFetchedCalendar ? calendarCache : history;

    return sourceData.filter((item) => {
      const matchesPlatform =
        filterPlatform === "all" || item.platform === filterPlatform;
      const matchesStatus =
        filterStatus === "all" ||
        (filterStatus === "piszkozat" &&
          (item.status === "piszkozat" || item.status === "draft")) ||
        (filterStatus === "időzítve" &&
          (item.status === "időzítve" || item.status === "scheduled")) ||
        (filterStatus === "posztolva" &&
          (item.status === "posztolva" ||
            item.status === "published" ||
            item.status === "approved"));
      const matchesBrandKit =
        filterBrandKitId === "all" || item.brandKitId === filterBrandKitId;
      const matchesUser =
        !adminMode ||
        filterUserId === "all" ||
        (item as any).userId === filterUserId;
      const matchesCampaign =
        filterCampaign === "all" || item.campaignTitle === filterCampaign;
      const itemDate = item.createdAt
        ? typeof item.createdAt === "string"
          ? new Date(item.createdAt).getTime()
          : (item.createdAt as any).toDate
            ? (item.createdAt as any).toDate().getTime()
            : new Date(item.createdAt).getTime()
        : 0;
      const matchesDateFrom =
        !filterDateFrom || itemDate >= new Date(filterDateFrom).getTime();
      const matchesDateTo =
        !filterDateTo ||
        itemDate <= new Date(filterDateTo).getTime() + 86400000; // Include end date
      const matchesSearch =
        !searchQuery ||
        item.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (adminMode &&
          (item as any).userEmail
            ?.toLowerCase()
            .includes(searchQuery.toLowerCase()));
      return (
        matchesPlatform &&
        matchesStatus &&
        matchesBrandKit &&
        matchesUser &&
        matchesCampaign &&
        matchesDateFrom &&
        matchesDateTo &&
        matchesSearch
      );
    });
  }, [
    history,
    filterPlatform,
    filterStatus,
    filterBrandKitId,
    filterUserId,
    filterCampaign,
    filterDateFrom,
    filterDateTo,
    searchQuery,
    adminMode,
    viewMode,
    hasFetchedCalendar,
    calendarCacheMap,
  ]);

  // Special fetch for Calendar Mode to guarantee full month overview fetching 1 Summary Document per month
  useEffect(() => {
    if (viewMode !== "calendar" || !user || adminMode || isFetchingCalendarRef.current) return;
    
    const yearMonth = `${currentMonth.getFullYear()}_${String(currentMonth.getMonth() + 1).padStart(2, '0')}`;
    
    // Check if we already fetched this month
    if (calendarCacheMap[yearMonth]) {
        setHasFetchedCalendar(true);
        return;
    }

    const fetchFullCalendarContext = async () => {
      isFetchingCalendarRef.current = true;
      try {
        const docRef = doc(db, `users/${user.uid}/calendar_summaries`, yearMonth);
        const docSnap = await getDoc(docRef);
        
        let allCalendarItems: GeneratedContent[] = [];
        if (docSnap.exists()) {
           const data = docSnap.data();
           const postsMap = data.posts || {};
           
           for (const key in postsMap) {
              allCalendarItems.push({
                 id: postsMap[key].id,
                 content: "", // Dummy content for type requirements
                 ...postsMap[key],
                 userId: user.uid
              } as GeneratedContent);
           }
        } else {
           // If the summary doc doesn't exist, we fallback by running the historical 
           // heavy query ONE TIME to fetch this month's posts and build the optimized summary document forever.
           console.log("Summary doc missing for this month. Building it via fallback fetch...");
           
           const platforms: Platform[] = ["facebook", "instagram", "linkedin", "wordpress"];
           const newPostsMap: Record<string, any> = {};

           // Time boundaries for the requested month
           const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).toISOString();
           const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0, 23, 59, 59, 999).toISOString();

           for (const platform of platforms) {
               // We loop through all the user's brandKits because the summary must contain ALL profiles for the global view
               for (const bk of brandKits) {
                  const bkPath = collection(db, `users/${user.uid}/brandKits/${bk.id}/${platform}`);
                  const q = query(
                     bkPath, 
                     where("createdAt", ">=", startOfMonth), 
                     where("createdAt", "<=", endOfMonth)
                  );
                  const snap = await getDocs(q);
                  
                  snap.docs.forEach(d => {
                     const data = d.data();
                     
                     let titleSnippet = data.title || "";
                     if (!titleSnippet && data.content) {
                        titleSnippet = data.content.substring(0, 100);
                     }
                     if (titleSnippet.length > 100) {
                        titleSnippet = titleSnippet.substring(0, 100) + '...';
                     }
                     
                     const summaryItem = {
                       id: d.id,
                       platform,
                       brandKitId: bk.id,
                       status: data.status || "piszkozat",
                       createdAt: data.createdAt,
                       scheduledAt: data.scheduledAt || null,
                       titleSnippet,
                       hasImage: !!data.image || Boolean(data.slides?.length) || !!data.coverImage,
                       type: data.type || "Generált tartalom"
                     };
                     
                     const postKey = `${bk.id}_${platform}_${d.id}`;
                     newPostsMap[postKey] = summaryItem;
                     
                     allCalendarItems.push({
                        id: d.id,
                        content: "", // Dummy content for type requirements
                        ...summaryItem,
                        userId: user.uid
                     } as GeneratedContent);
                  });
               }
           }

           // Fire and forget: save this newly built summary doc so we never have to run this heavy query again for this month
           setDoc(docRef, { 
             yearMonth, 
             posts: newPostsMap 
           }).catch(err => console.error("Could not build summary doc", err));
        }
        
        // TEMPORARY TWEAK: INJECT DEMO POSTS
        const demoPosts = demoPostsData.posts as GeneratedContent[];
        allCalendarItems = [...allCalendarItems, ...demoPosts];

        setCalendarCacheMap(prev => ({
           ...prev,
           [yearMonth]: allCalendarItems
        }));
        setHasFetchedCalendar(true);
      } catch (e) {
        console.error("Calendar fetch error:", e);
      } finally {
        isFetchingCalendarRef.current = false;
      }
    };

    fetchFullCalendarContext();
  }, [viewMode, user, currentMonth, adminMode]);

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return;

    const targetUserId = adminMode ? (itemToDelete as any).userId : user?.uid;
    const targetBrandKitId = (itemToDelete as any).brandKitId;

    if (!targetUserId || !targetBrandKitId) return;

    setIsDeleting(true);
    const path = `users/${targetUserId}/brandKits/${targetBrandKitId}/${itemToDelete.platform}`;
    try {
      await deleteDoc(doc(db, path, itemToDelete.id));
      await syncCalendarSummary(targetUserId, targetBrandKitId, itemToDelete.id, null, itemToDelete.platform);
      
      setHistory((prev) => prev.filter((item) => item.id !== itemToDelete.id));
      if (adminMode && onAdminPostDelete) {
        onAdminPostDelete(itemToDelete.id);
      }
      toast.success("Tartalom törölve!");
      setItemToDelete(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    } finally {
      setIsDeleting(false);
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case "facebook":
        return <Facebook className="w-4 h-4" />;
      case "instagram":
        return <Instagram className="w-4 h-4" />;
      case "linkedin":
        return <Linkedin className="w-4 h-4" />;
      case "wordpress":
        return <Globe className="w-4 h-4" />;
      default:
        return <Globe className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (
    status?: string,
    scheduledAt?: string,
    publishedAt?: string,
  ) => {
    switch (status) {
      case "piszkozat":
      case "draft":
        return (
          <div className="flex items-center gap-1 bg-slate-500/10 px-4 py-2 rounded-lg">
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
              Piszkozat
            </span>
          </div>
        );
      case "időzítve":
      case "scheduled":
        return (
          <div
            className="flex items-center gap-1 bg-[#60A5FA]/10 px-4 py-2 rounded-lg"
            title={
              scheduledAt ? new Date(scheduledAt).toLocaleString("hu-HU") : ""
            }
          >
            <span className="text-[10px] font-black text-[#60A5FA] uppercase tracking-widest">
              Időzítve{" "}
              {scheduledAt
                ? `(${new Date(scheduledAt).toLocaleDateString("hu-HU", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })})`
                : ""}
            </span>
          </div>
        );
      case "posztolva":
      case "published":
      case "approved":
        return (
          <div
            className="flex items-center gap-1 bg-green-500/10 px-3 py-1.5 rounded-lg"
            title={
              publishedAt ? new Date(publishedAt).toLocaleString("hu-HU") : ""
            }
          >
            <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">
              Publikálva{" "}
              {publishedAt
                ? `(${new Date(publishedAt).toLocaleDateString("hu-HU", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })})`
                : ""}
            </span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1 bg-slate-500/10 px-3 py-1.5 rounded-lg">
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
              Piszkozat
            </span>
          </div>
        );
    }
  };

  const handleEditSave = async () => {
    if (!editingItem) return;

    const targetUserId = adminMode ? (editingItem as any).userId : user?.uid;
    const targetBrandKitId = (editingItem as any).brandKitId;

    if (!targetUserId || !targetBrandKitId) return;

    setIsSaving(true);
    const path = `users/${targetUserId}/brandKits/${targetBrandKitId}/${editingItem.platform}`;

    try {
      const contentPkg = ensureContentPackage(editContent);
      const updateData: any = {
        content: contentPkg.html,
        markdown: contentPkg.markdown,
        plainText: contentPkg.plain,
        image: editImage,
        images: editImages.length > 0 ? (editImages[0] === editImage ? editImages : [editImage, ...editImages.slice(1)]) : (editImage ? [editImage] : []),
        slides: editSlides,
        status: editStatus,
      };

      if (adminMode) {
        updateData.adminEdited = true;
        updateData.editedByAdminAt = new Date().toISOString();
      }

      // Check document size
      let entrySize = JSON.stringify(updateData).length;
      if (entrySize > 900000) {
        // Leave some buffer for Firestore metadata
        toast.error("A tartalom túl nagy, a képek méretét csökkentjük...");

        // Try to resize main image
        if (updateData.image && updateData.image.startsWith("data:image")) {
          updateData.image = await resizeImage(updateData.image, 400, 0.5);
        }

        // Try to resize slide images
        if (updateData.slides) {
          updateData.slides = await Promise.all(
            updateData.slides.map(async (s: any) => {
              if (s.image && s.image.startsWith("data:image")) {
                return { ...s, image: await resizeImage(s.image, 300, 0.5) };
              }
              return s;
            }),
          );
        }

        entrySize = JSON.stringify(updateData).length;
        if (entrySize > 1000000) {
          toast.error(
            "Még mindig túl nagy a tartalom, a képek nélkül mentjük.",
          );
          updateData.image = null;
          if (updateData.slides) {
            updateData.slides = updateData.slides.map((s: any) => ({
              ...s,
              image: null,
            }));
          }
        }
      }

      if (editStatus === "időzítve" && editScheduledAt) {
        updateData.scheduledAt = editScheduledAt;
      } else {
        updateData.scheduledAt = null;
      }

      if (editStatus === "posztolva" && editingItem.status !== "posztolva") {
        updateData.publishedAt = new Date().toISOString();
      }

      await updateDoc(doc(db, path, editingItem.id), updateData);

      // Update local history state to reflect changes immediately
      const updatedPost = {
        ...editingItem,
        content: editContent,
        image: updateData.image || undefined,
        images: updateData.images || [],
        slides: updateData.slides || [],
        status: editStatus,
        scheduledAt: editStatus === "időzítve" ? editScheduledAt : undefined,
        publishedAt: updateData.publishedAt || editingItem.publishedAt,
      };

      if (adminMode) {
        updatedPost.adminEdited = true;
        updatedPost.editedByAdminAt = updateData.editedByAdminAt;
      }

      await syncCalendarSummary(targetUserId, editingItem.brandKitId, editingItem.id, updatedPost);

      setHistory((prev) =>
        prev.map((item) => (item.id === editingItem.id ? updatedPost : item)),
      );

      if (adminMode && onAdminPostUpdate) {
        onAdminPostUpdate(updatedPost);
      }

      toast.success("Tartalom sikeresen frissítve!");
      setEditingItem(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const resizedImage = await resizeImage(
            reader.result as string,
            800,
            0.7,
          );
          setEditImage(resizedImage);
        } catch (error) {
          console.error("Image resize failed", error);
          setEditImage(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRegenerateImage = async () => {
    if (!adminMode && (!user || !profileData || profileData.credits < 2)) {
      toast.error(
        "Nincs elég kredited a kép generálásához (2 kredit szükséges).",
      );
      return;
    }

    setIsGeneratingImage(true);
    setGenerationStep("Kép generálása folyamatban...");

    try {
      const promptToUse =
        imagePrompt || editingItem?.prompt || "Kreatív borítókép a poszthoz";
      const generatedImage = await wrappedGenerateAIImage(promptToUse, "1:1");

      if (generatedImage) {
        setEditImage(generatedImage);

        if (!adminMode && user) {
          // Use deductCredits instead of direct increment
          const costResult = {
            total_cost: 2,
            base_cost: 0,
            additional_cost: 0,
            regeneration_cost: 2,
            breakdown: [{ item: "Kép újragenerálása a szerkesztőben", credits: 2 }]
          };

          const deduction = await deductCredits(user.uid, costResult, {
            description: "Kép újragenerálása a szerkesztőben",
            thumbnail: generatedImage.substring(0, 1000)
          });

          if (!deduction.success) {
            toast.error(deduction.message === "Insufficient credits" ? "Nincs elég kredited a kép újragenerálásához!" : deduction.message);
            return;
          }
        }

        toast.success("Kép sikeresen legenerálva!");
      }
    } catch (error) {
      console.error("Error regenerating image:", error);
      toast.error("Hiba történt a kép generálása során.");
    } finally {
      setIsGeneratingImage(false);
      setGenerationStep(null);
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Adjust firstDay to start from Monday (0: Mon, 6: Sun)
    const adjustedFirstDay = firstDay === 0 ? 6 : firstDay - 1;

    return { adjustedFirstDay, daysInMonth };
  };

  const changeMonth = (offset: number) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentMonth(newDate);
  };

  const { adjustedFirstDay, daysInMonth } = getDaysInMonth(currentMonth);
  const calendarDays = Array.from({ length: 42 }, (_, i) => {
    const day = i - adjustedFirstDay + 1;
    if (day > 0 && day <= daysInMonth) {
      return new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    }
    return null;
  });

  const isPostPublished = (status: string) => status === "posztolva" || status === "published" || status === "approved";

  const getItemsForDay = (day: Date) => {
    return filteredHistory.filter((item) => {
      // It is a draft without schedule, exclude from calendar
      if (!item.scheduledAt && !isPostPublished(item.status)) return false;

      const dateStr = item.scheduledAt || item.publishedAt || item.createdAt;
      if (!dateStr) return false;
      const dateToUse = typeof dateStr === 'string' ? new Date(dateStr) : new Date(dateStr.seconds ? dateStr.seconds * 1000 : dateStr);
      
      return (
        dateToUse.getDate() === day.getDate() &&
        dateToUse.getMonth() === day.getMonth() &&
        dateToUse.getFullYear() === day.getFullYear()
      );
    });
  };

  const draftItems = useMemo(() => {
    return filteredHistory.filter(h => !h.scheduledAt && !isPostPublished(h.status));
  }, [filteredHistory]);

  return (
    <div className={`${isEmbedded ? "" : "min-h-screen"} transition-colors duration-500 relative`}>
      <div className={`w-full ${isEmbedded ? "" : "max-w-7xl mx-auto p-4 sm:p-6 lg:p-8"} space-y-6`}>
        {isCalendarPage && (
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 mt-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] opacity-60">
                <div className="w-12 h-[2px] bg-primary rounded-full transition-colors" />
                Planning
              </div>
              <div className="flex items-center justify-between gap-4">
                <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] uppercase">
                  Tartalom<br className="hidden sm:block lg:hidden" />
                  <span className="text-primary">Naptár</span>
                </h1>
                <button 
                  onClick={() => window.location.reload()}
                  className="p-3 bg-primary/5 hover:bg-primary/10 rounded-2xl transition-all border border-primary/10"
                  title="Oldal frissítése"
                >
                  <RefreshCw className="w-5 h-5 text-primary" />
                </button>
              </div>
              <p className="mt-4 text-sm font-medium opacity-70 max-w-lg leading-relaxed">
                Tervezd meg és tekintsd át{" "}
                {filteredBrandKitForBg
                  ? `a(z) ${filteredBrandKitForBg.name}`
                  : "az összes brand"}{" "}
                posztjait egy professzionális marketing naptárban.
                <br />
                Találatok: <span className="font-black text-foreground">{getTotalPostCount()}</span> generált poszt.
              </p>
            </div>
            <div className="flex items-center gap-1 bg-[#0F2E48]/5 dark:bg-[#0F2E48]/20 backdrop-blur-xl p-1 rounded-2xl border border-[#0F2E48]/5 dark:border-white/10 shadow-xl self-start lg:self-end">
              <button
                onClick={() => setViewMode("grid")}
                className={`px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all ${viewMode === "grid" ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-white/5 hover:text-foreground"}`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                Lista
              </button>
              <button
                onClick={() => setViewMode("calendar")}
                className={`px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all ${viewMode === "calendar" ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20" : "text-muted-foreground hover:bg-white/5 hover:text-foreground"}`}
              >
                <Calendar className="w-3.5 h-3.5" />
                Naptár
              </button>
            </div>
          </div>
        )}
        {!adminMode && !isEmbedded && !isCalendarPage && (
          <header className="space-y-4 mb-12">
            <div className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.4em] opacity-60">
              <div className="w-12 h-[2px] bg-primary rounded-full transition-colors" />
              Archaívum
            </div>
            <div className="flex items-center justify-between gap-4">
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter leading-[1.1] uppercase">
                Generált<br />
                <span className="text-primary">Tartalmak</span>
              </h1>
              <button 
                onClick={() => window.location.reload()}
                className="p-3 bg-primary/5 hover:bg-primary/10 rounded-2xl transition-all border border-primary/10"
                title="Oldal frissítése"
              >
                <RefreshCw className="w-5 h-5 text-primary" />
              </button>
            </div>
            <p className="text-base font-medium max-w-xl leading-relaxed opacity-70 mt-4">
              Az összes eddigi SmartPhases generáció gyűjtőhelye. Kezeld, szerkeszd és időzítsd posztjaidat egyetlen felületen.
              <br />
              Összesen <span className="font-black text-foreground">{getTotalPostCount()}</span> generált poszt található.
            </p>
          </header>
        )}

        {/* Filters & Search - Mission Control Style */}
        <div className="bg-white/80 dark:bg-[#0F2E48]/20 backdrop-blur-2xl border border-[#0F2E48]/5 dark:border-white/10 rounded-[32px] p-6 shadow-2xl space-y-6">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground/50" />
              <input
                type="text"
                placeholder="Kutasd át az archívumot..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-14 bg-[#0F2E48]/5 dark:bg-[#0F2E48]/40 border border-[#0F2E48]/10 dark:border-white/5 rounded-2xl pl-14 pr-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition-all placeholder:text-muted-foreground/50 shadow-sm"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex flex-wrap items-center gap-3">
              {adminMode && (
                <div className="relative min-w-[160px] flex-1">
                  <Select
                    value={filterUserId}
                    onValueChange={(val) => setFilterUserId(val)}
                  >
                    <SelectTrigger className="h-14 bg-[#0F2E48]/5 dark:bg-white/5 border-[#0F2E48]/10 dark:border-white/10 rounded-2xl pl-4 pr-10 font-bold text-[10px] uppercase tracking-widest text-foreground hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 transition-colors shadow-sm">
                      <div className="flex items-center gap-2">
                        <Filter className="w-3.5 h-3.5 text-muted-foreground" />
                        <SelectValue placeholder="Felhasználó" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-border bg-background/98 backdrop-blur-xl shadow-2xl">
                      <SelectItem value="all">Minden felhasználó</SelectItem>
                      {adminUsers?.map((u) => (
                        <SelectItem key={u.uid} value={u.uid}>
                          {u.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="relative min-w-[160px] flex-1">
                <Select
                  value={filterBrandKitId}
                  onValueChange={(val) => setFilterBrandKitId(val)}
                >
                  <SelectTrigger className="h-14 bg-[#0F2E48]/5 dark:bg-white/5 border-[#0F2E48]/10 dark:border-white/10 rounded-2xl pl-4 pr-10 font-bold text-[10px] uppercase tracking-widest text-foreground hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 transition-colors shadow-sm">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-muted-foreground" />
                      <SelectValue placeholder="Brand kit" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-border bg-background/98 backdrop-blur-xl shadow-2xl">
                    <SelectItem value="all">Minden brand</SelectItem>
                    {(adminMode ? adminBrandKits : brandKits)?.map((kit) => (
                      <SelectItem key={kit.id} value={kit.id}>
                        {kit.name}{" "}
                        {adminMode && kit.userEmail ? `(${kit.userEmail})` : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="relative min-w-[140px] flex-1">
                <Select
                  value={filterPlatform}
                  onValueChange={(val) => setFilterPlatform(val as any)}
                >
                  <SelectTrigger className="h-14 bg-[#0F2E48]/5 dark:bg-white/5 border-[#0F2E48]/10 dark:border-white/10 rounded-2xl pl-4 pr-10 font-bold text-[10px] uppercase tracking-widest text-foreground hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 transition-colors shadow-sm">
                    <div className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-muted-foreground" />
                      <SelectValue placeholder="Platform" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-border bg-background/98 backdrop-blur-xl shadow-2xl">
                    <SelectItem value="all">Összes platform</SelectItem>
                    <SelectItem value="facebook">Facebook</SelectItem>
                    <SelectItem value="instagram">Instagram</SelectItem>
                    <SelectItem value="linkedin">LinkedIn</SelectItem>
                    <SelectItem value="wordpress">WordPress</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="relative min-w-[140px] flex-1">
                <Select
                  value={filterStatus}
                  onValueChange={(val) => setFilterStatus(val)}
                >
                  <SelectTrigger className="h-14 bg-[#0F2E48]/5 dark:bg-white/5 border-[#0F2E48]/10 dark:border-white/10 rounded-2xl pl-4 pr-10 font-bold text-[10px] uppercase tracking-widest text-foreground hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 transition-colors shadow-sm">
                    <div className="flex items-center gap-2">
                      <History className="w-3.5 h-3.5 text-muted-foreground" />
                      <SelectValue placeholder="Státusz" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="rounded-2xl border-border bg-background/98 backdrop-blur-xl shadow-2xl">
                    <SelectItem value="all">Összes állapot</SelectItem>
                    <SelectItem value="piszkozat">Piszkozat</SelectItem>
                    <SelectItem value="időzítve">Időzítve</SelectItem>
                    <SelectItem value="posztolva">Publikálva</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Popover>
                <PopoverTrigger
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 bg-[#0F2E48]/5 dark:bg-white/5 border border-[#0F2E48]/10 dark:border-white/10 rounded-2xl h-14 col-span-2 sm:col-span-3 lg:flex-1 lg:min-w-[320px] shadow-sm cursor-pointer group hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 transition-colors text-left",
                    (!filterDateFrom && !filterDateTo) && "text-muted-foreground"
                  )}
                >
                  <Calendar className="w-4 h-4 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span className="text-[10px] font-black uppercase tracking-widest text-foreground truncate">
                      {filterDateFrom ? format(parseISO(filterDateFrom), "yyyy. MM. dd.", { locale: hu }) : "ÉÉÉÉ. HH. NN."}
                    </span>
                    <span className="text-muted-foreground/30 shrink-0 font-bold">—</span>
                    <span className="text-[10px] font-black uppercase tracking-widest text-foreground truncate">
                      {filterDateTo ? format(parseISO(filterDateTo), "yyyy. MM. dd.", { locale: hu }) : "ÉÉÉÉ. HH. NN."}
                    </span>
                  </div>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0 rounded-2xl border-border bg-background/98 backdrop-blur-xl shadow-2xl" align="end">
                  <CalendarUI
                    initialFocus
                    mode="range"
                    defaultMonth={filterDateFrom ? parseISO(filterDateFrom) : new Date()}
                    selected={{
                      from: filterDateFrom ? parseISO(filterDateFrom) : undefined,
                      to: filterDateTo ? parseISO(filterDateTo) : undefined,
                    }}
                    onSelect={(range: DateRange | undefined) => {
                      if (range?.from) {
                        setFilterDateFrom(format(range.from, "yyyy-MM-dd"));
                      } else {
                        setFilterDateFrom("");
                      }
                      if (range?.to) {
                        setFilterDateTo(format(range.to, "yyyy-MM-dd"));
                      } else {
                        setFilterDateTo("");
                      }
                    }}
                    numberOfMonths={2}
                    locale={hu}
                    className="rounded-2xl"
                  />
                </PopoverContent>
              </Popover>

              {(filterPlatform !== "all" ||
                filterStatus !== "all" ||
                filterBrandKitId !== "all" ||
                filterCampaign !== "all" ||
                filterDateFrom ||
                filterDateTo ||
                searchQuery) && (
                <button
                  onClick={() => {
                    setFilterPlatform("all");
                    setFilterStatus("all");
                    setFilterBrandKitId("all");
                    setFilterCampaign("all");
                    setFilterDateFrom("");
                    setFilterDateTo("");
                    setSearchQuery("");
                    // Explicitly clear and reset
                    setHistory([]);
                    setLoadMoreTrigger(0);
                  }}
                  className="px-6 py-4 flex items-center justify-center gap-2 text-[10px] font-black text-primary uppercase tracking-[0.2em] hover:bg-primary/10 bg-primary/5 border border-primary/10 rounded-2xl transition-all active:scale-95"
                >
                  <X className="w-3 h-3" />
                  Alaphelyzet
                </button>
              )}
            </div>

            <AnimatePresence>
              {filterBrandKitId !== "all" && availableCampaigns.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-t border-[#0F2E48]/10 dark:border-white/10 pt-6 mt-4"
                >
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Sparkles className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-widest text-foreground">Kampány szűrő</h4>
                        <p className="text-[10px] text-muted-foreground font-medium">Szűrj rá a(z) {brandKits.find(k => k.id === filterBrandKitId)?.name} kampányaira</p>
                      </div>
                    </div>

                    <div className="w-full sm:w-72">
                      <Select
                        value={filterCampaign}
                        onValueChange={(val) => setFilterCampaign(val)}
                      >
                        <SelectTrigger className="h-12 bg-[#0F2E48]/5 dark:bg-white/5 border-[#0F2E48]/10 dark:border-white/10 rounded-xl pl-4 pr-10 font-bold text-[10px] uppercase tracking-widest text-foreground hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 transition-colors shadow-sm">
                          <div className="flex items-center gap-2">
                            <Filter className="w-3.5 h-3.5 text-muted-foreground" />
                            <SelectValue placeholder="Összes kampány" />
                          </div>
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-border bg-background/98 backdrop-blur-xl shadow-2xl max-h-80">
                          <SelectItem value="all">Összes kampány</SelectItem>
                          {availableCampaigns.map((camp) => (
                            <SelectItem key={camp} value={camp}>
                              {camp}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* History Grid / Calendar View */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-6">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              <Award className="w-6 h-6 text-primary absolute inset-0 m-auto animate-pulse" />
            </div>
            <p className="text-sm font-black uppercase tracking-widest text-muted-foreground animate-pulse">
              Adatok szinkronizálása...
            </p>
          </div>
        ) : (forceViewMode || viewMode) === "grid" ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredHistory.length === 0 ? (
              <div className="col-span-full py-32 px-8 border-2 border-dashed border-white/10 rounded-[48px] text-center text-muted-foreground bg-white/5 backdrop-blur-xl flex flex-col items-center justify-center gap-6">
                <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-2 shadow-inner">
                  <Search className="w-12 h-12 text-primary/60" />
                </div>
                <h2 className="text-3xl font-black text-foreground tracking-tighter uppercase">
                  {history.length === 0 ? "Az archívum üres." : "Nincs találat."}
                </h2>
                <p className="text-sm font-medium mb-4 max-w-md opacity-60 leading-relaxed">
                  {history.length === 0 
                    ? "Indíts el egy kampányt a generátorban, és minden itt fog megjelenni." 
                    : "Módosítsd a szűrőket vagy a keresési feltételeket a találatok megjelenítéséhez."}
                </p>
                {history.length === 0 && !adminMode && (
                  <button 
                    onClick={() => navigate('/dashboard')}
                    className="glass-btn-primary px-10 py-4"
                  >
                    Tartalomgenerálás
                  </button>
                )}
              </div>
            ) : (
              filteredHistory.map((item) => (
                <div
                  key={`${item.platform}-${item.id}`}
                  onClick={() => {
                    setEditingItem(item);
                    setEditContent(item.markdown || item.content);
                    setEditImage(item.image || (item.images && item.images[0]) || null);
                    setEditImages(item.images || (item.image ? [item.image] : []));
                    setEditStatus(item.status || "piszkozat");
                    setEditScheduledAt(item.scheduledAt || "");
                    setEditSlides(item.slides || []);
                  }}
                  className="group relative flex flex-col aspect-[4/5] bg-white/80 dark:bg-[#0F2E48]/40 backdrop-blur-xl border border-[#0F2E48]/10 dark:border-white/10 rounded-[40px] overflow-hidden transition-all duration-700 hover:shadow-[0_48px_96px_-16px_rgba(0,0,0,0.1)] dark:hover:shadow-[0_48px_96px_-16px_rgba(0,0,0,0.6)] hover:-translate-y-2 cursor-pointer"
                >
                  {/* Background Layer: Image or Topographic Fallback */}
                  <div className="absolute inset-0 z-0">
                    {item.image ? (
                      <>
                        <img
                          src={item.image}
                          alt="Background"
                          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                          referrerPolicy="no-referrer"
                        />
                        {/* Adaptive Overlay: More aggressive in dark mode, balanced in light mode */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F2E48] via-[#0F2E48]/40 to-transparent dark:from-[#0F2E48] dark:via-[#0F2E48]/60 opacity-60 dark:opacity-80 group-hover:opacity-70 dark:group-hover:opacity-90 transition-opacity" />
                        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#0F2E48]/80 via-[#0F2E48]/40 to-transparent" />
                      </>
                    ) : (
                      <div className="w-full h-full bg-slate-50 dark:bg-[#0F2E48]/60 mikro-topo-bg dark:mikro-topo-bg-dark opacity-10 dark:opacity-40 transition-opacity group-hover:opacity-20 dark:group-hover:opacity-60" />
                    )}
                  </div>

                  {/* Top Layer: Content and Labels */}
                  <div className="relative z-10 flex flex-col h-full p-8 justify-between">
                    {/* Top Section: Meta Info */}
                    <div className="flex items-start justify-between">
                      <div className="flex flex-wrap gap-2">
                        <div className="flex items-center gap-1 bg-white/40 dark:bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#0F2E48]/5 dark:border-white/20">
                          <span className={`${item.image ? 'text-white' : 'text-primary'}`}>
                            {getPlatformIcon(item.platform)}
                          </span>
                          <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${item.image ? 'text-white' : 'text-foreground'}`}>
                            {item.platform}
                          </span>
                        </div>
                        {item.brandKitName && (
                          <div className="flex items-center gap-2 bg-white/40 dark:bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#0F2E48]/5 dark:border-white/20">
                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${item.image ? 'text-white' : 'text-foreground'}`}>
                              {item.brandKitName}
                            </span>
                          </div>
                        )}
                        {getStatusBadge(
                          item.status,
                          item.scheduledAt,
                          item.publishedAt,
                        )}
                      </div>

                      <div className={`flex flex-col items-end ${item.image ? 'text-white/60 group-hover:text-white' : 'text-muted-foreground group-hover:text-foreground'} transition-colors`}>
                        <div className="text-[10px] font-black tracking-widest uppercase">
                          {item.createdAt
                            ? new Date(
                                typeof item.createdAt === "string"
                                  ? item.createdAt
                                  : (item.createdAt as any).toDate
                                    ? (item.createdAt as any).toDate()
                                    : item.createdAt,
                              ).toLocaleDateString("hu-HU", {
                                month: "short",
                                day: "numeric",
                              })
                            : "-"}
                        </div>
                        <div className="text-[9px] font-bold opacity-60">
                           {item.createdAt
                            ? new Date(
                                typeof item.createdAt === "string"
                                  ? item.createdAt
                                  : (item.createdAt as any).toDate
                                    ? (item.createdAt as any).toDate()
                                    : item.createdAt,
                              ).toLocaleTimeString("hu-HU", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "-"}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Section: Content & Actions */}
                    <div className="space-y-4">
                       {item.campaignTitle && (
                          <div className={`inline-flex items-center gap-2 ${item.image ? 'bg-primary/20 backdrop-blur-md border-primary/30' : 'bg-primary/10 border-primary/20'} px-3 py-1 rounded-lg border`}>
                             <div className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                             <span className="text-[9px] font-black text-primary uppercase tracking-widest truncate max-w-[150px]">
                               {item.campaignTitle}
                             </span>
                          </div>
                       )}

                       <div className="space-y-2">
                         <h3 className={`text-2xl font-black line-clamp-2 tracking-tight leading-[1.1] transition-transform duration-500 group-hover:-translate-y-1 ${item.image ? 'text-white' : 'text-foreground'}`}>
                           {item.title || (item.content.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, ' ').substring(0, 30) + "...")}
                         </h3>
                         <div
                           className={`text-xs line-clamp-2 leading-relaxed font-medium transition-all ${item.image ? 'text-white/50 group-hover:text-white/80' : 'text-muted-foreground group-hover:text-foreground'} group-hover:line-clamp-3`}
                           dangerouslySetInnerHTML={{
                             __html: DOMPurify.sanitize(item.content.replace(/&nbsp;/g, ' ')),
                           }}
                         />
                       </div>

                       <div className={`pt-4 mt-auto border-t ${item.image ? 'border-white/10' : 'border-[#0F2E48]/5'}`}>
                          <div className="flex items-center gap-2 w-full min-w-0 pr-12">
                             <span className={`text-[9px] font-black uppercase tracking-widest truncate shrink-0 max-w-[45%] ${item.image ? 'text-white/50' : 'text-muted-foreground/60'}`}>{item.brandKitName || "STUDIO"}</span>
                             <div className="w-1 h-1 rounded-full bg-primary/40 shrink-0" />
                             <span className={`text-[9px] font-medium uppercase tracking-[0.1em] truncate shrink ${item.image ? 'text-white/40' : 'text-muted-foreground/50'}`}>{item.type || "Post"}</span>
                          </div>

                          <div className="absolute bottom-6 right-8 flex items-center gap-1 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 bg-background/80 dark:bg-[#0F2E48]/80 backdrop-blur-md p-1 rounded-xl shadow-lg border border-border">
                             {!(
                               item.status === "posztolva" ||
                               item.status === "published" ||
                               item.status === "approved"
                             ) && (isAdmin || (profileData?.packageId && ["business", "enterprise"].includes(profileData.packageId))) && (
                               <button
                                 onClick={(e) => { e.stopPropagation(); setChatItem(item); }}
                                 className={`p-2 rounded-lg transition-all active:scale-90 ${item.image ? 'hover:bg-primary/20 text-white hover:text-primary' : 'hover:bg-primary/20 text-muted-foreground hover:text-primary'}`}
                               >
                                 <MessageSquare className="w-4 h-4" />
                               </button>
                             )}
                             <button
                               onClick={(e) => {
                                 e.stopPropagation();
                                 setEditingItem(item);
                                 setEditContent(item.content);
                                 setEditImage(item.image || (item.images && item.images[0]) || null);
                                 setEditImages(item.images || (item.image ? [item.image] : []));
                                 setEditStatus(item.status || "piszkozat");
                                 setEditScheduledAt(item.scheduledAt || "");
                                 setEditSlides(item.slides || []);
                               }}
                               className={`p-2 rounded-lg transition-all active:scale-90 ${item.image ? 'hover:bg-primary/20 text-white hover:text-primary' : 'hover:bg-primary/20 text-muted-foreground hover:text-primary'}`}
                             >
                               <Edit2 className="w-4 h-4" />
                             </button>
                             <button
                               onClick={(e) => { e.stopPropagation(); setItemToDelete(item); }}
                               className={`p-2 rounded-lg transition-all active:scale-90 ${item.image ? 'hover:bg-red-500/30 text-white hover:text-red-500' : 'hover:bg-red-500/20 text-muted-foreground hover:text-red-500'}`}
                             >
                               <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
          {hasMore && viewMode === "grid" && !isLoading && (
            <div className="flex justify-center mt-12 mb-24">
              <button
                onClick={handleLoadMore}
                disabled={isMoreLoading}
                className="glass-btn-primary px-8 py-4 flex items-center gap-3 active:scale-95 transition-all disabled:opacity-50"
              >
                {isMoreLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ArrowRight className="w-5 h-5" />
                )}
                <span className="text-sm font-black uppercase tracking-widest">További posztok betöltése</span>
              </button>
            </div>
          )}
        </>
      ) : (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Drafts Sidebar */}
            <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
              <div className="w-full lg:w-64 shrink-0 glass-card rounded-2xl p-4 flex flex-col h-[800px] overflow-hidden">
                <h3 className="font-black text-sm uppercase tracking-widest text-muted-foreground mb-4">Piszkozatok</h3>
                <div className="overflow-y-auto custom-scrollbar flex-1 pr-2 space-y-2">
                  {draftItems.length === 0 ? (
                    <div className="text-xs font-medium text-muted-foreground text-center py-8">Nincsenek elérhető piszkozatok.</div>
                  ) : (
                    draftItems.map(item => (
                      <DraggableCalendarItem 
                        key={item.id} 
                        item={item} 
                        getPlatformIcon={getPlatformIcon}
                        onClick={() => {
                          setEditingItem(item);
                          setEditContent(item.content);
                          setEditImage(item.image || (item.images && item.images[0]) || null);
                          setEditImages(item.images || (item.image ? [item.image] : []));
                          setEditStatus(item.status || "piszkozat");
                          setEditScheduledAt(item.scheduledAt || "");
                          setEditSlides(item.slides || []);
                        }}
                      />
                    ))
                  )}
                </div>
              </div>
              
              <div className="flex-1">
                <CalendarCard
                  currentMonth={currentMonth}
                  onPrevMonth={() => changeMonth(-1)}
                  onNextMonth={() => changeMonth(1)}
                  onToday={() => setCurrentMonth(new Date())}
                  calendarDays={calendarDays}
                  renderDayContent={(day) => {
                    const items = getItemsForDay(day);
                    return (
                      <>
                        {items.map((item) => (
                          <DraggableCalendarItem 
                            key={item.id} 
                            item={item} 
                            getPlatformIcon={getPlatformIcon}
                            onClick={() => {
                              setEditingItem(item);
                              setEditContent(item.content);
                              setEditImage(item.image || (item.images && item.images[0]) || null);
                              setEditImages(item.images || (item.image ? [item.image] : []));
                              setEditStatus(item.status || "piszkozat");
                              setEditScheduledAt(item.scheduledAt || "");
                              setEditSlides(item.slides || []);
                            }}
                          />
                        ))}
                      </>
                    );
                  }}
                />
              </div>
              <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
                {activeItem ? (
                  <div className="w-[180px] p-2 rounded-lg bg-primary/10 border border-primary/20 shadow-xl backdrop-blur-md flex items-center gap-2">
                    <span className="shrink-0 scale-75 text-primary">
                      {getPlatformIcon(activeItem.platform)}
                    </span>
                    <span className="text-[10px] font-bold truncate text-foreground">
                      {activeItem.title || activeItem.content.replace(/<[^>]*>/g, "").substring(0, 20) + "..."}
                    </span>
                  </div>
                ) : null}
              </DragOverlay>
            </DndContext>
          </div>
        )}

        {/* Edit Modal */}
        <Modal
          isOpen={!!editingItem}
          onClose={() => setEditingItem(null)}
          title={
            editingItem?.status === "posztolva" ||
            editingItem?.status === "published" ||
            editingItem?.status === "approved"
              ? "Tartalom megtekintése"
              : "Tartalom szerkesztése"
          }
          icon={
            editingItem?.status === "posztolva" ||
            editingItem?.status === "published" ||
            editingItem?.status === "approved" ? (
              <Eye className="w-5 h-5" />
            ) : (
              <Edit2 className="w-5 h-5" />
            )
          }
          headerActions={
            editingItem && (
              <div className="flex items-center gap-1 sm:gap-2">
                {(isAdmin || profileData?.packageId === "enterprise" || user?.email === 'hello@smartphases.hu') && (
                  <button
                    onClick={() => setIsStrategistOpen(true)}
                    className="flex flex-col items-center gap-1 p-2 sm:p-3 hover:bg-primary/10 rounded-xl transition-all text-muted-foreground hover:text-primary group"
                    title="Smart Strategist: Professzionális marketing tanácsadó. Átvilágítja a kutatási adatokat és rendszerszintű 'Intelligence' szabályokat hoz létre a jövőbeli posztokhoz. (Kizárólag Enterprise Pro)"
                  >
                    <Brain className="w-5 h-5 sm:w-6 sm:h-6" />
                    <span className="text-[9px] font-black uppercase tracking-widest leading-none text-center">Stratégiai<br/>Tanácsadó</span>
                  </button>
                )}
                {(isAdmin || ["business", "enterprise"].includes(profileData?.packageId)) && (
                  <button
                    onClick={() => setChatItem({ content: editContent })}
                    className="flex flex-col items-center gap-1 p-2 sm:p-3 hover:bg-primary/10 rounded-xl transition-all text-muted-foreground hover:text-primary group"
                    title="Smart Chat: Interaktív szerkesztés. Kérj tetszőleges módosítást a konkrét szövegen (pl. 'legyen vidámabb'), vagy beszélgess az AI-al a tartalomról. (Business és Enterprise)"
                  >
                    <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6" />
                    <span className="text-[9px] font-black uppercase tracking-widest leading-none text-center">Chat az<br/>AI-val</span>
                  </button>
                )}
                <button
                  onClick={() => handleReportError(editingItem!)}
                  className="flex flex-col items-center gap-1 p-2 sm:p-3 hover:bg-primary/10 rounded-xl transition-all text-muted-foreground hover:text-primary group"
                  title="Technikai Elemzés: Diagnosztizálja a generálási folyamatot. Ha hibát észlelsz vagy elégedetlen vagy, ez segít megérteni mi történt és jelenti a fejlesztőknek."
                >
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                  <span className="text-[9px] font-black uppercase tracking-widest leading-none text-center">Probléma<br/>Elemzés</span>
                </button>
              </div>
            )
          }
          metadata={
            editingItem && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-lg shrink-0">
                  <span className="text-primary">
                    {getPlatformIcon(editingItem.platform)}
                  </span>
                  <span className="text-[10px] font-black text-primary uppercase tracking-widest">
                    {editingItem.platform}
                  </span>
                </div>
                {editingItem.brandKitName && (
                  <div className="flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-lg shrink-0">
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest">
                      {editingItem.brandKitName}
                    </span>
                  </div>
                )}
                {getStatusBadge(
                  editStatus,
                  editScheduledAt,
                  editingItem.publishedAt,
                )}
                {editingItem.campaignTitle && (
                  <div className="flex items-center gap-1 bg-purple-500/10 px-3 py-1.5 rounded-lg shrink-0">
                    <span
                      className="text-[10px] font-black text-purple-600 uppercase tracking-widest"
                      title={editingItem.campaignTitle}
                    >
                      {editingItem.campaignTitle.length > 20
                        ? `${editingItem.campaignTitle.substring(0, 20)}...`
                        : editingItem.campaignTitle}
                    </span>
                  </div>
                )}
                {!!editingItem.creditCost && editingItem.creditCost > 0 && (
                  <div className="flex items-center gap-1 bg-amber-500/10 px-3 py-1.5 rounded-lg shrink-0">
                    <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">
                      {editingItem.creditCost} kredit
                    </span>
                  </div>
                )}
                <div className="text-[10px] text-muted-foreground/60 font-black tracking-tighter ml-2 flex flex-col">
                  <span>
                    {editingItem.createdAt
                      ? new Date(
                          typeof editingItem.createdAt === "string"
                            ? editingItem.createdAt
                            : (editingItem.createdAt as any).toDate
                              ? (editingItem.createdAt as any).toDate()
                              : editingItem.createdAt,
                        ).toLocaleDateString("hu-HU", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })
                      : "-"}
                  </span>
                  <span>
                    {editingItem.createdAt
                      ? new Date(
                          typeof editingItem.createdAt === "string"
                            ? editingItem.createdAt
                            : (editingItem.createdAt as any).toDate
                              ? (editingItem.createdAt as any).toDate()
                              : editingItem.createdAt,
                        ).toLocaleTimeString("hu-HU", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "-"}
                  </span>
                </div>
              </div>
            )
          }
          footer={
            <div className="flex justify-between items-center">
              <div className="flex gap-2 items-center">
                {editingItem?.status !== "posztolva" &&
                  editingItem?.status !== "published" &&
                  editingItem?.status !== "approved" && (
                    <>
                      {editStatus === "időzítve" ? (
                        <div className="flex items-center gap-2 bg-[#60A5FA]/10 px-3 py-2 rounded-xl border border-[#60A5FA]/20">
                          <Calendar className="w-4 h-4 text-[#60A5FA]" />
                          <input
                            type="datetime-local"
                            value={editScheduledAt}
                            onChange={(e) => setEditScheduledAt(e.target.value)}
                            className="bg-transparent text-xs font-bold text-[#60A5FA] focus:outline-none"
                          />
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setEditStatus("időzítve");
                            if (!editScheduledAt) {
                              const tomorrow = new Date();
                              tomorrow.setDate(tomorrow.getDate() + 1);
                              tomorrow.setHours(10, 0, 0, 0);
                              const tzoffset =
                                new Date().getTimezoneOffset() * 60000;
                              const localISOTime = new Date(
                                tomorrow.getTime() - tzoffset,
                              )
                                .toISOString()
                                .slice(0, 16);
                              setEditScheduledAt(localISOTime);
                            }
                          }}
                          disabled={isSaving}
                          className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold bg-[#60A5FA]/10 text-[#60A5FA] hover:bg-[#60A5FA]/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Calendar className="w-4 h-4" />
                          Időzítés
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setEditStatus("posztolva");
                        }}
                        disabled={isSaving || editStatus === "posztolva"}
                        className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold bg-green-500/10 text-green-600 hover:bg-green-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Globe className="w-4 h-4" />
                        Publikálás
                      </button>
                    </>
                  )}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setEditingItem(null)}
                  className="px-6 py-2.5 rounded-xl font-bold text-muted-foreground hover:bg-muted transition-colors"
                >
                  {editingItem?.status === "posztolva" ||
                  editingItem?.status === "published" ||
                  editingItem?.status === "approved"
                    ? "Bezárás"
                    : "Mégse"}
                </button>
                {!(
                  editingItem?.status === "posztolva" ||
                  editingItem?.status === "published" ||
                  editingItem?.status === "approved"
                ) && (
                  <button
                    onClick={handleEditSave}
                    disabled={isSaving || !editContent.trim()}
                    className="glass-btn-primary px-6 py-3 flex items-center justify-center gap-2"
                  >
                    {isSaving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Mentés
                  </button>
                )}
              </div>
            </div>
          }
        >
          <div className="flex flex-col gap-8">
            {/* AI Helpers Info - Legend */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-6 rounded-[32px] bg-primary/5 border border-primary/10 mb-2">
              {(isAdmin || profileData?.planId === "enterprise" || user?.email === 'hello@smartphases.hu') && (
                  <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 shadow-sm">
                          <Brain className="w-5 h-5 text-primary" />
                      </div>
                      <div className="space-y-1">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.1em] text-primary">Stratégiai tanácsadó</h4>
                          <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">Szakmai átvilágítás, rendszerszintű javítás, szabályalkotás és teljes újragenerálás. (Enterprise Pro csomag része)</p>
                      </div>
                  </div>
              )}
              {(isAdmin || ["business", "enterprise"].includes(profileData?.planId)) && (
                  <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 shadow-sm">
                          <MessageSquare className="w-5 h-5 text-primary" />
                      </div>
                      <div className="space-y-1">
                          <h4 className="text-[10px] font-black uppercase tracking-[0.1em] text-primary">Chat az AI-al</h4>
                          <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">Interaktív párbeszéd a tartalomról, manuális finomítások és egyedi szerkesztés.</p>
                      </div>
                  </div>
              )}
              <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 shadow-sm">
                      <Sparkles className="w-5 h-5 text-primary" />
                  </div>
                  <div className="space-y-1">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.1em] text-primary">AI Probléma elemzés</h4>
                      <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">Technikai diagnózis készítése és hibajelentés, ha a generált tartalom nem megfelelő.</p>
                  </div>
              </div>
            </div>

            {/* Carousel Slides Editor */}
            {editSlides.length > 0 && (
              <div className="space-y-6">
                <label className="glass-label">
                  Slide-ok szerkesztése
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {editSlides.map((slide, index) => (
                    <div
                      key={slide.id}
                      className="bg-muted/30 rounded-2xl p-6 border border-border space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-primary uppercase bg-primary/5 px-2 py-0.5 rounded-md">
                          {index + 1}. Slide
                        </span>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                            Fő felirat a képen
                          </label>
                          <input
                            type="text"
                            value={slide.text}
                            onChange={(e) => {
                              const newSlides = [...editSlides];
                              newSlides[index].text = e.target.value;
                              setEditSlides(newSlides);
                            }}
                            readOnly={
                              editingItem?.status === "posztolva" ||
                              editingItem?.status === "published" ||
                              editingItem?.status === "approved"
                            }
                            className="glass-input w-full text-xs shadow-sm disabled:opacity-50"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                            Rövid leírás (opcionális)
                          </label>
                          <textarea
                            value={slide.description || ""}
                            onChange={(e) => {
                              const newSlides = [...editSlides];
                              newSlides[index].description = e.target.value;
                              setEditSlides(newSlides);
                            }}
                            readOnly={
                              editingItem?.status === "posztolva" ||
                              editingItem?.status === "published" ||
                              editingItem?.status === "approved"
                            }
                            className="glass-input w-full text-xs h-16 resize-none shadow-sm disabled:opacity-50"
                          />
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="aspect-square bg-background rounded-xl overflow-hidden border border-border relative group">
                          {slide.image ? (
                            <img
                              src={slide.image}
                              alt={`Slide ${index + 1}`}
                              className="w-full h-full object-cover cursor-zoom-in"
                              referrerPolicy="no-referrer"
                              onClick={() => setEnlargedImage(slide.image)}
                            />
                          ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground/40 gap-1">
                              <ImageIcon className="w-6 h-6 opacity-20" />
                              <span className="text-[8px] font-bold uppercase tracking-widest opacity-30">
                                Nincs kép
                              </span>
                            </div>
                          )}
                          {!(
                            editingItem?.status === "posztolva" ||
                            editingItem?.status === "published" ||
                            editingItem?.status === "approved"
                          ) && (
                            <div className="absolute inset-0 bg-[#0F2E48]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <button
                                onClick={() => {
                                  const newSlides = [...editSlides];
                                  newSlides[index].image = null;
                                  setEditSlides(newSlides);
                                }}
                                className="p-2 bg-background rounded-full hover:bg-muted transition-all active:scale-95"
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </button>
                            </div>
                          )}
                        </div>

                        {!(
                          editingItem?.status === "posztolva" ||
                          editingItem?.status === "published" ||
                          editingItem?.status === "approved"
                        ) && (
                          <>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                Kép prompt
                              </label>
                              <textarea
                                value={slide.imagePrompt || ""}
                                onChange={(e) => {
                                  const newSlides = [...editSlides];
                                  newSlides[index].imagePrompt = e.target.value;
                                  setEditSlides(newSlides);
                                }}
                                placeholder="Írd le a képet az AI-nak..."
                                className="glass-input w-full text-[10px] h-16 resize-none shadow-sm"
                              />
                            </div>

                            <div className="flex flex-col gap-2">
                              <button
                                onClick={async () => {
                                  if (
                                    !adminMode &&
                                    (!profileData || profileData.credits < 2)
                                  ) {
                                    toast.error(
                                      "Nincs elég kredited a kép újragenerálásához!",
                                    );
                                    return;
                                  }
                                  setIsGeneratingImage(true);
                                  setGenerationStep(
                                    "Carousel slide kép újragenerálása...",
                                  );
                                  try {
                                    const url = await wrappedGenerateAIImage(
                                      slide.imagePrompt ||
                                        "Modern, professional social media image",
                                      "1:1",
                                    );
                                    if (url) {
                                      const newSlides = [...editSlides];
                                      newSlides[index].image = url;
                                      setEditSlides(newSlides);
                                      if (!adminMode && user) {
                                        // Resize thumbnail for history
                                        let thumbnail = null;
                                        if (url && url.startsWith("data:image")) {
                                          try {
                                            thumbnail = await resizeImage(url, 200, 0.6);
                                          } catch (e) {
                                            console.error("Thumbnail resize failed", e);
                                            thumbnail = null;
                                          }
                                        } else {
                                          thumbnail = url;
                                        }

                                        const costResult = {
                                          total_cost: 2,
                                          base_cost: 0,
                                          additional_cost: 0,
                                          regeneration_cost: 2,
                                          breakdown: [{ item: "Carousel slide kép újragenerálás", credits: 2 }]
                                        };

                                        const deduction = await deductCredits(user.uid, costResult, {
                                          description: `Carousel slide kép újragenerálás`,
                                          thumbnail: thumbnail
                                        });

                                        if (!deduction.success) {
                                          toast.error(deduction.message === "Insufficient credits" ? "Nincs elég kredited a kép újragenerálásához!" : deduction.message);
                                          return;
                                        }
                                        // End of the block
                                        toast.success("Kép újragenerálva! Levonva: 2 kredit.");
                                        return;
                                      } else if (adminMode) {
                                        toast.success("Kép újragenerálva!");
                                      }
                                    }
                                  } catch (e) {
                                    toast.error(
                                      "Hiba a kép generálása közben.",
                                    );
                                  } finally {
                                    setIsGeneratingImage(false);
                                    setGenerationStep(null);
                                  }
                                }}
                                className="w-full flex items-center justify-center gap-2 py-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl text-[10px] font-bold transition-all active:scale-95"
                              >
                                <Sparkles className="w-3 h-3" />
                                Újragenerálás (2 kredit)
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Text Editor */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    {editSlides.length > 0 ? "Leírás / Caption" : "Szövegtörzs"}
                  </label>
                </div>
                <div className="space-y-4">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    readOnly={
                      editingItem?.status === "posztolva" ||
                      editingItem?.status === "published" ||
                      editingItem?.status === "approved"
                    }
                    className="w-full h-[450px] p-6 bg-muted/50 border border-border rounded-[32px] focus:ring-2 focus:ring-primary/20 outline-none resize-none font-medium custom-scrollbar text-sm leading-relaxed"
                    placeholder="Tartalom szerkesztése (Markdown támogatott)..."
                  />
                </div>
              </div>

              {/* Right Column: Image or Research */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                    {activeRightTab === "image"
                      ? "Borítókép"
                      : "Kutatási adatok"}
                  </label>
                  <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
                    <button
                      onClick={() => setActiveRightTab("image")}
                      className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all ${
                        activeRightTab === "image"
                          ? "bg-background shadow-sm text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Kép
                    </button>
                    <button
                      onClick={() => setActiveRightTab("research")}
                      className={`px-3 py-1 text-[10px] font-bold uppercase rounded-md transition-all ${
                        activeRightTab === "research"
                          ? "bg-background shadow-sm text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Kutatás
                    </button>
                  </div>
                </div>

                {activeRightTab === "image" ? (
                  <div className="space-y-6">
                    <div className="aspect-video bg-muted rounded-2xl overflow-hidden border-2 border-dashed border-border relative group">
                      {editImage ? (
                        <img
                          src={editImage}
                          alt="Cover"
                          className="w-full h-full object-cover cursor-zoom-in"
                          referrerPolicy="no-referrer"
                          onClick={() => setEnlargedImage(editImage)}
                        />
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground gap-2">
                          <ImageIcon className="w-8 h-8 opacity-20" />
                          <span className="text-[10px] font-bold uppercase tracking-widest opacity-30">
                            Nincs borítókép
                          </span>
                        </div>
                      )}
                      {isGeneratingImage && (
                        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                          <Loader2 className="w-8 h-8 text-primary animate-spin" />
                          <p className="text-sm font-bold text-primary animate-pulse">
                            Új kép generálása...
                          </p>
                        </div>
                      )}
                    </div>

                    {!(
                      editingItem?.status === "posztolva" ||
                      editingItem?.status === "published" ||
                      editingItem?.status === "approved"
                    ) && (
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={imagePrompt}
                            onChange={(e) => setImagePrompt(e.target.value)}
                            placeholder="Kép generálási prompt (opcionális)"
                            className="flex-1 bg-muted/50 border border-border rounded-xl px-4 py-2 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                          />
                          <button
                            onClick={handleRegenerateImage}
                            disabled={
                              isGeneratingImage ||
                              (profileData?.credits || 0) < 2
                            }
                            className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl font-bold transition-colors disabled:opacity-50"
                            title="Új kép generálása (2 kredit)"
                          >
                            <RefreshCw className="w-4 h-4" />
                            Újragenerálás (2 kredit)
                          </button>
                        </div>

                        <div className="relative">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-muted hover:bg-muted/80 text-foreground rounded-xl font-bold transition-colors">
                            <Upload className="w-4 h-4" />
                            Saját kép feltöltése
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-muted/30 rounded-2xl p-6 border border-border h-[550px] overflow-y-auto custom-scrollbar">
                    {editingItem?.researchContent ? (
                      <div className="space-y-6">
                        <div
                          className="text-sm text-foreground leading-relaxed prose prose-sm max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-strong:text-foreground prose-li:text-muted-foreground"
                          dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(parsedResearch),
                          }}
                        />
                        {editingItem.researchSources &&
                          editingItem.researchSources.length > 0 && (
                            <div className="pt-6 border-t border-border">
                              <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">
                                Források
                              </h4>
                              <ul className="space-y-2">
                                {editingItem.researchSources.map(
                                  (source, idx) => (
                                    <li
                                      key={idx}
                                      className="flex items-start gap-2 text-[10px] text-muted-foreground"
                                    >
                                      <span className="mt-1.5 w-1 h-1 rounded-full bg-primary/40 shrink-0" />
                                      <a
                                        href={source}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="hover:text-primary transition-colors break-all"
                                      >
                                        {source}
                                      </a>
                                    </li>
                                  ),
                                )}
                              </ul>
                            </div>
                          )}
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-2 opacity-40">
                        <Search className="w-8 h-8" />
                        <p className="text-xs font-medium">
                          Nincs kutatási adat
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Modal>

        {/* Chat Modal */}
        {chatItem && (
          <ChatModal
            isOpen={!!chatItem}
            onClose={() => setChatItem(null)}
            postContent={chatItem.content}
            onUpdateContent={(newContent) => {
              if (editingItem) {
                setEditContent(newContent);
              } else {
                // Open edit modal with the new content
                setEditingItem(chatItem as GeneratedContent);
                setEditContent(newContent);
                setEditStatus(
                  (chatItem as GeneratedContent).status || "piszkozat",
                );
                setEditScheduledAt(
                  (chatItem as GeneratedContent).scheduledAt || "",
                );
              }
              setChatItem({
                ...chatItem,
                content: newContent,
              } as GeneratedContent);
            }}
          />
        )}

        {/* Smart Strategist Chat Modal */}
        <Modal
          isOpen={isStrategistOpen}
          onClose={() => setIsStrategistOpen(false)}
          title="Strategista Tanácsadó"
          icon={<Brain className="w-5 h-5" />}
        >
          {editingItem && (
            <SmartStrategistChat 
              postItem={{...editingItem, content: editContent}} 
              onClose={() => setIsStrategistOpen(false)}
              onPostUpdate={(newContent) => setEditContent(newContent)}
            />
          )}
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={!!itemToDelete}
          onClose={() => setItemToDelete(null)}
          title="Tartalom törlése"
        >
          <div className="p-6 space-y-6">
            <p className="text-muted-foreground">
              Biztosan törölni szeretnéd ezt a tartalmat? Ez a művelet nem
              vonható vissza.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setItemToDelete(null)}
                disabled={isDeleting}
                className="px-6 py-2.5 rounded-xl font-bold text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
              >
                Mégse
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold bg-destructive text-destructive-foreground hover:bg-destructive/90 transition-colors disabled:opacity-50"
              >
                {isDeleting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                Törlés
              </button>
            </div>
          </div>
        </Modal>

        <AnimatePresence>
          {isBugDiagnosisModalOpen && reportingItem && (
            <BugDiagnosisModal
              isOpen={isBugDiagnosisModalOpen}
              onClose={() => {
                setIsBugDiagnosisModalOpen(false);
                setReportingItem(null);
              }}
              onComplete={() => {
                setIsBugDiagnosisModalOpen(false);
                setReportingItem(null);
              }}
              platform={reportingItem.platform as Platform}
              postData={{
                content: ensureContentPackage(reportingItem.content).plain,
                type: reportingItem.type || "social_post",
                sourceContent: reportingItem.formData?.topic || reportingItem.formData?.offer_what || ""
              }}
              itemPath={`users/${adminMode ? (reportingItem as any).userId : user?.uid}/brandKits/${reportingItem.brandKitId}/${reportingItem.platform}/${reportingItem.id}`}
            />
          )}
        </AnimatePresence>
      </div>
      {/* Scheduling Modal */}
      <Modal
        isOpen={isSchedulingModalOpen}
        onClose={() => {
          setIsSchedulingModalOpen(false);
          setItemToSchedule(null);
        }}
        title="Bejegyzés ütemezése"
        icon={<Clock className="w-5 h-5" />}
        footer={
          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                setIsSchedulingModalOpen(false);
                setItemToSchedule(null);
              }}
              className="px-6 py-3 rounded-xl font-bold text-sm text-muted-foreground hover:bg-muted transition-colors"
            >
              Mégse
            </button>
            <button
              onClick={handleScheduleConfirm}
              disabled={isSaving || !scheduleDateTime}
              className="glass-btn-primary px-8 py-3 flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Calendar className="w-4 h-4" />
              )}
              Időzítés mentése
            </button>
          </div>
        }
      >
        <div className="space-y-6 py-4">
          <div className="p-6 rounded-3xl bg-primary/5 border border-primary/10 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10 text-primary">
                {itemToSchedule && getPlatformIcon(itemToSchedule.platform)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60">Kiválasztott tartalom</p>
                <h4 className="font-bold text-foreground truncate">
                  {itemToSchedule?.title || itemToSchedule?.content?.replace(/<[^>]*>/g, "").substring(0, 50) + "..."}
                </h4>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Válassz dátumot és időpontot</label>
            <div className="relative">
              <input
                type="datetime-local"
                value={scheduleDateTime}
                onChange={(e) => setScheduleDateTime(e.target.value)}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full h-16 bg-[#0F2E48]/5 dark:bg-white/5 border border-[#0F2E48]/10 dark:border-white/10 rounded-2xl px-6 font-bold text-lg outline-none focus:ring-4 focus:ring-primary/10 transition-all appearance-none"
              />
              <Calendar className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
            </div>
            <p className="text-[10px] text-muted-foreground font-medium flex items-center gap-1.5 px-1">
              <Clock className="w-3 h-3" />
              A rendszer a beállított időpontban automatikusan publikálhatóvá teszi a posztot.
            </p>
          </div>
        </div>
      </Modal>
      <ImageModal
        isOpen={!!enlargedImage}
        onClose={() => setEnlargedImage(null)}
        imageUrl={enlargedImage || ""}
      />
    </div>
  );
}

export default function HistoryPage() {
  return <HistoryComponent />;
}
