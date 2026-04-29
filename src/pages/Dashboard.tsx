/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { createPortal } from "react-dom";
import {
  Facebook,
  Instagram,
  Linkedin,
  Globe,
  Send,
  Settings,
  History,
  CheckCircle,
  Copy,
  Edit3,
  Trash2,
  ChevronRight,
  ArrowLeft,
  Loader2,
  AlertCircle,
  FileText,
  Search,
  Sparkles,
  Image as ImageIcon,
  Upload,
  Wand2,
  RefreshCw,
  User,
  Moon,
  Sun,
  PenTool,
  ArrowRight,
  ChevronDown as ChevronDownIcon,
  X,
  Save,
  MessageSquare,
  Calendar,
  Award,
  Clock,
  Key,
  AlertTriangle,
  Zap,
  CreditCard,
  Layers,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GENERATOR_TIPS } from "../constants/tips";
import DOMPurify from "dompurify";
import { PLATFORM_CONFIGS, STYLE_PROFILE_FIELDS } from "../constants";
import {
  Platform,
  PostType,
  StyleProfile,
  GeneratedContent,
  CarouselSlide,
  BrandKit,
  NormalizedAIResponse,
  NormalizedFormData,
  ContentPackage,
  PreparedContentViewModel,
  AIContentResponse,
} from "../types";
import { createContentPackage, ensureContentPackage } from "../utils/contentRenderer";
import { syncCalendarSummary } from "../utils/calendarSummary";
import { getFieldInstruction } from "../constants/fieldInstructions";
import {
  handleFirestoreError,
  OperationType,
} from "../utils/firestoreErrorHandler";
import { getDocsOptimized } from "../utils/firestoreCache";
import { checkAndAwardBadges } from "../utils/badgeEvaluator";
import { analyzeAndRespondToTicket } from "../utils/aiSupportAgent";
import { ExternalServices } from "../services/externalServices";
import { PlatformPreviews } from "../components/PlatformPreviews";
import { GeneratorPanel } from "../components/GeneratorPanel";
import { CampaignMode } from "../components/CampaignMode";
import { auth, db, storage } from "../firebase/firebase";
import {
  doc,
  getDoc,
  updateDoc,
  increment,
  collection,
  addDoc,
  deleteDoc,
  setDoc,
  getDocFromServer,
  serverTimestamp,
  query,
  orderBy,
  getDocs,
  limit,
  where,
  arrayUnion,
  runTransaction,
} from "firebase/firestore";
import { ChatModal } from "../components/ChatModal";
import { ref, uploadString, getDownloadURL } from "firebase/storage";
import { useAuth } from "../hooks/useAuth";
import { marked } from "marked";
import { useTheme } from "next-themes";
import toast from "react-hot-toast";
import { calculateCredits, reserveCredits, finalizeCredits, rollbackCredits, PRICING, CreditCostResult, CreditBreakdownItem, deductCredits } from "../utils/creditManager";
import { useBrandKits } from "../BrandKitContext";
import { resizeImage, uploadImageToStorage } from "../utils/imageUtils";
import { Onboarding } from "../components/Onboarding";
import { generateAIText, generateAIImage } from "../utils/aiUtils";
import { prepareContentForPreview, formatForClipboard } from "../utils/contentPreparer";
import { validateAndParseAIResponse, generateWithValidationRetry } from "../utils/aiResponseValidator";
import { normalizeFormData } from "../utils/formNormalization";
import { getSystemIntelligence } from "../utils/intelligenceService";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";

import { BugDiagnosisModal } from "../components/BugDiagnosisModal";
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

import { ImageModal } from "../components/ImageModal";
import { BrandProfileSelectorModal } from "../components/BrandProfileSelectorModal";
import { MediaSelectorModal } from "../components/MediaSelectorModal";
import { InteractiveHelp } from "../components/InteractiveHelp";

const generationTips = []; // Deprecated, using GENERATOR_TIPS now

const cleanupContent = (content: string) => {
  return content
    .replace(/\\n/g, '\n')
    .replace(/\\"/g, '"')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
};

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, isAdmin } = useAuth();
  const [appMode, setAppMode] = useState<"single" | "campaign">("single");
  const [resultTab, setResultTab] = useState<"content" | "research">("content");
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [activePlatform, setActivePlatform] = useState<Platform>("facebook");
  const [isBrandSelectorOpen, setIsBrandSelectorOpen] = useState(false);
  const [isReportBugModalOpen, setIsReportBugModalOpen] = useState(false);
  const [reportingItem, setReportingItem] = useState<GeneratedContent | null>(null);
  const [editModalData, setEditModalData] = useState<GeneratedContent | null>(null);
  const [editedTitle, setEditedTitle] = useState("");

  useEffect(() => {
    if (location.state && (location.state as any).platform) {
      setActivePlatform((location.state as any).platform);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);
  const { brandKits, activeBrandKitId, setActiveBrandKitId, activeBrandKit } = useBrandKits();
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  useEffect(() => {
    let interval: any;
    if (isGenerating) {
      setCurrentTipIndex(Math.floor(Math.random() * GENERATOR_TIPS.length));
      interval = setInterval(() => {
        setCurrentTipIndex(prev => (prev + 1) % GENERATOR_TIPS.length);
      }, 10000);
    }
    return () => clearInterval(interval);
  }, [isGenerating]);

  const wrappedGenerateAIImage = async (
    prompt: string,
    aspectRatio: string = "1:1",
  ) => {
    return generateAIImage(prompt, aspectRatio, user?.uid, activeBrandKit?.id);
  };

  const connectedPlatforms = useMemo(() => {
    return {
      facebook: !!activeBrandKit?.fbConnected,
      instagram: !!activeBrandKit?.igConnected,
      linkedin: !!activeBrandKit?.liConnected,
      wordpress: !!activeBrandKit?.wpConnected,
    };
  }, [activeBrandKit]);

  const hasConnectedPlatforms = Object.values(connectedPlatforms).some(Boolean);

  useEffect(() => {
    if (!activeBrandKit) return;

    // If the currently active platform is not connected, switch to the first connected one
    if (hasConnectedPlatforms && !connectedPlatforms[activePlatform]) {
      const firstConnected = (
        Object.keys(connectedPlatforms) as Platform[]
      ).find((p) => connectedPlatforms[p]);
      if (firstConnected) {
        setActivePlatform(firstConnected);
      }
    }
  }, [
    activeBrandKit,
    activePlatform,
    connectedPlatforms,
    hasConnectedPlatforms,
  ]);

  const [activePostType, setActivePostType] = useState<PostType>(
    PLATFORM_CONFIGS[0].postTypes[0],
  );
  const [generationSource, setGenerationSource] = useState<"topic" | "file">(
    "topic",
  );
  const [isAnalyzingFiles, setIsAnalyzingFiles] = useState(false);
  const [fileAnalysis, setFileAnalysis] = useState("");

  const [formData, setFormData] = useState<Record<string, any>>({
    imageSource: "ai"
  });

  useEffect(() => {
    const defaultData: Record<string, any> = {
      imageSource: "ai"
    };
    activePostType.fields.forEach((field) => {
      if (field.type === "select" && field.options && field.options.length > 0) {
        if (field.id === "imageSource" && field.options.some(opt => opt.value === "ai") && (activePlatform === "instagram" || activePlatform === "facebook")) {
          // Prefer AI generation for visual platforms
          defaultData[field.id] = "ai";
        } else {
          defaultData[field.id] = field.options[0].value;
        }
      } else if (field.type === "checkbox") {
        defaultData[field.id] = false;
      } else if (field.type === "boolean") {
        defaultData[field.id] = false;
      }
    });
    setFormData(defaultData);
  }, [activePostType, activePlatform]);

  const normalizedFormData = useMemo(() => normalizeFormData(formData, activeBrandKit), [formData, activeBrandKit]);

  const [chatItem, setChatItem] = useState<{ content: string } | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<
    { data: string; mimeType: string; name: string }[]
  >([]);
  const [styleProfile, setStyleProfile] = useState<StyleProfile>({
    tone: "Szakmai, de barátságos",
    address: "Tegező",
    forbiddenWords: ["sales-szagú", "agresszív", "kattintásvadász"],
  });

  useEffect(() => {
    if (activeBrandKit) {
      setStyleProfile({
        tone: activeBrandKit.tone || "Szakmai, de barátságos",
        address: activeBrandKit.address || "Tegező",
        forbiddenWords: activeBrandKit.forbiddenWords || ["sales-szagú", "agresszív", "kattintásvadász"],
        targetAudience: activeBrandKit.targetAudience,
        customInstructions: activeBrandKit.customInstructions,
        ...activeBrandKit
      });
    }
  }, [activeBrandKit]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(",")[1];
        setUploadedFiles((prev) => [
          ...prev,
          {
            data: base64String,
            mimeType: file.type,
            name: file.name,
          },
        ]);
        setFileAnalysis(""); // Clear analysis when files change
      };
      reader.readAsDataURL(file);
    });
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = (reader.result as string).split(",")[1];
            setUploadedFiles((prev) => [
              ...prev,
              {
                data: base64String,
                mimeType: file.type,
                name: `Pasted Image ${new Date().getTime()}`,
              },
            ]);
          };
          reader.readAsDataURL(file);
        }
      }
    }
  };

  const handleAnalyzeFiles = async () => {
    if (uploadedFiles.length === 0) return;

    setIsAnalyzingFiles(true);
    setGenerationStep("Fájlok elemzése...");
    try {
      const prompt = `Kérlek, elemezd a csatolt fájlo(ka)t. Foglald össze a legfontosabb adatokat, témákat, és nyerj ki belőle minden olyan releváns információt, amiből egy jó közösségi média poszt írható. A válaszod legyen tömör és fókuszált.`;
      const result = await generateAIText(prompt, uploadedFiles);
      if (result) {
        setFileAnalysis(result);
      }
    } catch (e) {
      console.error("Failed to analyze files:", e);
      toast.error("Hiba történt a fájlok elemzésekor.");
    } finally {
      setIsAnalyzingFiles(false);
      setGenerationStep(null);
    }
  };

  // Persist content per platform
  const [generatedContents, setGeneratedContents] = useState<
    Record<string, ContentPackage>
  >({});
  const [generatedVariations, setGeneratedVariations] = useState<
    Record<string, ContentPackage[]>
  >({});
  const [selectedVariationIndex, setSelectedVariationIndex] = useState<
    Record<string, number>
  >({});
  const [generatedTitles, setGeneratedTitles] = useState<
    Record<string, string>
  >({});
  const [generatedImages, setGeneratedImages] = useState<
    Record<string, string[]>
  >({});
  const [generatedSlides, setGeneratedSlides] = useState<
    Record<string, CarouselSlide[]>
  >({});
  const [generatedSlidesVariations, setGeneratedSlidesVariations] = useState<
    Record<string, CarouselSlide[][]>
  >({});
  const [generatedViewModels, setGeneratedViewModels] = useState<
    Record<string, PreparedContentViewModel[]>
  >({});
  const [generatedCreditCosts, setGeneratedCreditCosts] = useState<
    Record<string, number>
  >({});
  const [researchData, setResearchData] = useState<Record<string, string>>({});
  const [researchSources, setResearchSources] = useState<
    Record<string, string[]>
  >({});
  const [generationStep, setGenerationStep] = useState<string | null>(null);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    let interval: any;
    if (generationStep) {
      interval = setInterval(() => {
        setTipIndex((prev) => (prev + 1) % GENERATOR_TIPS.length);
      }, 10000);
    } else {
      setTipIndex(0);
    }
    return () => clearInterval(interval);
  }, [generationStep]);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingHistoryItem, setEditingHistoryItem] =
    useState<GeneratedContent | null>(null);
  const [editHistoryContent, setEditHistoryContent] = useState("");
  const [editHistoryImage, setEditHistoryImage] = useState<string | null>(null);
  const [editHistorySlides, setEditHistorySlides] = useState<CarouselSlide[]>(
    [],
  );
  const [isSavingHistory, setIsSavingHistory] = useState(false);
  const [history, setHistory] = useState<GeneratedContent[]>([]);
  const [filterPlatform, setFilterPlatform] = useState<Platform | "all">("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterBrandKitId, setFilterBrandKitId] = useState<string>("all");
  const [filterCampaignOnly, setFilterCampaignOnly] = useState<boolean>(false);
  const [filterDateFrom, setFilterDateFrom] = useState<string>("");
  const [filterDateTo, setFilterDateTo] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentDraftId, setCurrentDraftId] = useState<string | null>(null);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);
  const [isBugDiagnosisModalOpen, setIsBugDiagnosisModalOpen] = useState(false);
  const [isMediaSelectorOpen, setIsMediaSelectorOpen] = useState(false);
  const [reportDescription, setReportDescription] = useState("");
  const [approvalMode, setApprovalMode] = useState<"now" | "scheduled">("now");
  const [scheduledDate, setScheduledDate] = useState<string>(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 30); // Default to 30 mins from now
    return now.toISOString().slice(0, 16);
  });

  const [currentStep, setCurrentStep] = useState(0);
  const { theme, setTheme } = useTheme();

  const filteredBrandKitForBg = useMemo(() => {
    if (filterBrandKitId !== "all") {
      return brandKits.find((kit) => kit.id === filterBrandKitId) || null;
    }
    return activeBrandKit;
  }, [filterBrandKitId, brandKits, activeBrandKit]);

  const brandColor = filteredBrandKitForBg?.color;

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

  const sectionBgColor = brandColor
    ? theme === "dark"
      ? getComplementaryColor(brandColor)
      : brandColor
    : undefined;

  const sectionTextColor = sectionBgColor
    ? getContrastColor(sectionBgColor)
    : undefined;

  // Determination of dynamic styling for sidebar handled in Sidebar.tsx

  useEffect(() => {
    setFilterType("all");
  }, [filterPlatform]);

  // Use profile from AuthContext instead of fetching it here
  const profileData = profile;
  const showOnboarding = profile && !profile.onboardingCompleted;

  // Fetch History for active brand kit only to save quota
  useEffect(() => {
    let isMounted = true;
    if (!user || !activeBrandKitId) {
      setHistory([]);
      return;
    }

    const platforms: Platform[] = [
      "facebook",
      "instagram",
      "linkedin",
      "wordpress",
    ];

    const fetchHistory = async () => {
      if (!user || !activeBrandKitId) return;
      try {
        const fetchPromises: Promise<any[]>[] = [];

        // Only fetch for relevant platforms to save Firestore quota
        // 'all' represents everything, we use 'Összes' in some UI parts but the state is 'all'
        const isAll = filterPlatform === 'all' || filterPlatform === 'Összes';
        const activePlatforms = isAll
          ? platforms 
          : [filterPlatform.toLowerCase() as Platform];

        for (const platform of activePlatforms) {
          // Guard against invalid platform strings
          if (!platforms.includes(platform as Platform)) continue;

          const path = `users/${user.uid}/brandKits/${activeBrandKitId}/${platform}`;
          const ref = collection(db, path);
          // Limit to 20 recent items per platform
          const q = query(ref, orderBy("createdAt", "desc"), limit(20));
          
          const cacheKey = `history_${user.uid}_${activeBrandKitId}_${platform}`;
          fetchPromises.push(getDocsOptimized(q, cacheKey));
        }

        const results = await Promise.all(fetchPromises);
        if (!isMounted) return;
        const allItems = results.flat();

        setHistory(
          allItems.sort((a, b) => {
            const dateA = a.createdAt
              ? typeof a.createdAt === "string"
                ? new Date(a.createdAt).getTime()
                : (a.createdAt as any).toDate
                  ? (a.createdAt as any).toDate().getTime()
                  : new Date(a.createdAt).getTime()
              : 0;
            const dateB = b.createdAt
              ? typeof b.createdAt === "string"
                ? new Date(b.createdAt).getTime()
                : (b.createdAt as any).toDate
                  ? (b.createdAt as any).toDate().getTime()
                  : new Date(b.createdAt).getTime()
              : 0;
            return dateB - dateA;
          }),
        );
      } catch (error: any) {
        if (isMounted) {
          handleFirestoreError(error, OperationType.LIST, "history-dashboard");
        }
      }
    };

    fetchHistory();
    return () => {
      isMounted = false;
    };
  }, [user, brandKits, activeBrandKitId]);

  // Update styleProfile when activeBrandKit changes
  useEffect(() => {
    if (activeBrandKit) {
      const { id, name, color, isDefault, createdAt, ...rest } = activeBrandKit;
      setStyleProfile(rest as StyleProfile);
    }
  }, [activeBrandKit]);

  const saveGeneratedContent = async (
    content: string | ContentPackage,
    title: string,
    images: string[],
    formData: any,
    slides?: CarouselSlide[],
    costResult?: CreditCostResult,
    research?: string,
    sources?: string[],
    normalizedData?: NormalizedFormData,
    reservationId?: string,
  ) => {
    let finalImages = [...images];
    let finalSlides = slides ? [...slides] : undefined;
    
    // Ensure we have a package for structured saving
    const contentPkg = ensureContentPackage(content);

    if (user && activeBrandKitId) {
      const timestamp = Date.now();
      
      // Handle multiple images
      finalImages = await Promise.all(
        finalImages.map(async (img, idx) => {
          if (img && img.startsWith("data:image")) {
            return await uploadImageToStorage(
              storage,
              img,
              `users/${user.uid}/brandKits/${activeBrandKitId}/images/${timestamp}_${idx}_main.png`,
            );
          }
          return img;
        })
      );

      if (finalSlides) {
        finalSlides = await Promise.all(
          finalSlides.map(async (slide, idx) => {
            if (slide.image && slide.image.startsWith("data:image")) {
              const slideImageUrl = await uploadImageToStorage(
                storage,
                slide.image,
                `users/${user.uid}/brandKits/${activeBrandKitId}/images/${timestamp}_slide_${idx}.png`,
              );
              return { ...slide, image: slideImageUrl };
            }
            return slide;
          }),
        );
      }
    }

    const newEntry: Record<string, any> = {
      userId: user?.uid,
      platform: activePlatform,
      type: activePostType.label,
      content: contentPkg.html,
      markdown: contentPkg.markdown,
      plainText: contentPkg.plain,
      title: title,
      campaignTitle: formData.campaignTitle || null,
      image: finalImages[0] || null, // For backward compatibility in some views
      images: finalImages,
      slides: finalSlides,
      createdAt: new Date().toISOString(),
      status: "piszkozat",
      formData: JSON.parse(JSON.stringify(formData)), // Remove any nested undefined values
      normalizedData: normalizedData || null,
      creditCost: costResult?.total_cost || 0,
      brandKitId: activeBrandKitId,
      researchContent: research || null,
      researchSources: sources || null,
      sourceContent: (formData.topic || "") + (formData.additionalInfo ? `\n\nInfó: ${formData.additionalInfo}` : "") + (fileAnalysis ? `\n\nFájlelemzés: ${fileAnalysis}` : ""),
      reservationId: reservationId || null
    };

    // Remove any top-level undefined values
    Object.keys(newEntry).forEach(key => {
      if (newEntry[key] === undefined) {
        delete newEntry[key];
      }
    });

    // Check document size as fallback
    let entrySize = JSON.stringify(newEntry).length;
    if (entrySize > 700000) {
      console.warn("Document size exceeds limit, resizing images.");
      try {
        if (newEntry.images && newEntry.images.length > 0) {
          newEntry.images = await Promise.all(
            newEntry.images.map(img => img.startsWith("data:image") ? resizeImage(img, 500, 0.5) : Promise.resolve(img))
          );
          newEntry.image = newEntry.images[0];
        }

        if (newEntry.slides) {
          newEntry.slides = await Promise.all(
            newEntry.slides.map(async (s) => {
              if (s.image && s.image.startsWith("data:image")) {
                return { ...s, image: await resizeImage(s.image, 400, 0.5) };
              }
              return s;
            }),
          );
        }

        entrySize = JSON.stringify(newEntry).length;
        if (entrySize > 900000) {
          newEntry.image = null;
          newEntry.images = [];
          if (newEntry.slides) {
            newEntry.slides = newEntry.slides.map((s) => ({
              ...s,
              image: null,
            }));
          }
          toast.error(
            "A tartalom túl nagy, ezért a képek nélkül mentettük az előzményekbe.",
          );
        } else {
          toast.success(
            "A képek méretét csökkentettük, hogy elmenthető legyen.",
          );
        }
      } catch (e) {
        console.error("Resize failed", e);
        newEntry.image = null;
        if (newEntry.slides) {
          newEntry.slides = newEntry.slides.map((s) => ({ ...s, image: null }));
        }
        toast.error(
          "A tartalom túl nagy, ezért a képek nélkül mentettük az előzményekbe.",
        );
      }
    }

    // Save to Firestore history
    console.log(
      "Attempting to save to Firestore history:",
      user,
      activeBrandKitId,
    );
    if (user && activeBrandKitId) {
      const path = `users/${user.uid}/brandKits/${activeBrandKitId}/${activePlatform}`;
      try {
        const result = await runTransaction(db, async (transaction) => {
          // 1. Transactional credit finalization
          if (reservationId) {
             // We can't easily mixed runTransaction with another transaction logic in finalizeCredits 
             // without passing the transaction object, but finalizeCredits uses runTransaction internally.
             // For simplicity and immediate fix, we'll finalize BEFORE the save transaction or inside it manually if we refactor finalizeCredits to accept a transaction.
             // Actually, let's just finalize standardly as it's a separate entity.
          }

          // 2. Transactional history save
          const historyColRef = collection(db, path);
          const newDocRef = doc(historyColRef);
          const entryToSave = { ...newEntry, id: newDocRef.id } as any;
          transaction.set(newDocRef, entryToSave);

          // 3. Transactional stats update
          const userRef = doc(db, 'users', user.uid);
          const brandKitRef = doc(db, 'users', user.uid, 'brandKits', activeBrandKitId);
          const platformStatKey = `postStats.${activePlatform}`;
          
          transaction.update(userRef, { [platformStatKey]: increment(1) });
          
          const brandKitUpdates: any = { [platformStatKey]: increment(1) };
          if (entryToSave.campaignTitle) {
            brandKitUpdates.campaigns = arrayUnion(entryToSave.campaignTitle);
          }
          transaction.update(brandKitRef, brandKitUpdates);
          
          return newDocRef.id;
        });

        if (result) {
          // Finalize credits AFTER successful save transaction to ensure "Finalized" means "Saved"
          if (user && reservationId) {
            await finalizeCredits(user.uid, reservationId);
          }

          // Post-transaction side effects
          await syncCalendarSummary(user.uid, activeBrandKitId, result, newEntry, activePlatform);
          setCurrentDraftId(result);
          toast.success("Tartalom elmentve és kreditek véglegesítve!");
          checkAndAwardBadges(user.uid);
          return result;
        }
      } catch (error: any) {
        console.error("Save transaction failure:", error);
        
        // If we have a reservation but save failed, we should rollback
        if (user && reservationId) {
          await rollbackCredits(user.uid, reservationId, "Mentési hiba: " + error.message);
        }

        toast.error(error.message || "Hiba a mentés során.");
        throw error;
      }
    } else {
      console.warn(
        "Skipping Firestore save: user or activeBrandKitId is missing",
        { user: !!user, activeBrandKitId },
      );
    }
    return null;
  };

  const updateCurrentDraft = async (
    content: string,
    title?: string,
    slides?: CarouselSlide[],
    image?: string | null,
    images?: string[],
  ) => {
    if (user && activeBrandKitId && currentDraftId) {
      const path = `users/${user.uid}/brandKits/${activeBrandKitId}/${activePlatform}`;
      try {
        const updateData: any = { 
          content: content,
          updatedAt: new Date().toISOString()
        };
        if (title !== undefined) updateData.title = title;
        if (slides !== undefined) updateData.slides = slides;
        if (image !== undefined) updateData.image = image;
        if (images !== undefined) updateData.images = images;

        await updateDoc(doc(db, path, currentDraftId), updateData);
        
        // Sync to calendar summary
        await syncCalendarSummary(user.uid, activeBrandKitId, currentDraftId, {
          ...updateData,
          platform: activePlatform,
          status: "piszkozat" // When updating draft, it's still a draft
        });
      } catch (error) {
        console.error("Failed to update draft:", error);
      }
    }
  };

  const handleBugDiagnosisComplete = async (diagnosis: string, conversation: any[]) => {
    try {
      const ticketId = `diag_${Date.now()}`;
      const subject = `AI Diagnózis (${activePlatform}): ${generatedTitles[activePlatform] || "Cím nélkül"}`;
      
      const ticketData = {
        id: ticketId,
        userId: user?.uid,
        userEmail: auth.currentUser?.email || "",
        userName: profile?.displayName || user?.displayName || "Felhasználó",
        subject: subject,
        message: conversation[1]?.content || diagnosis, // Use first user message or diagnosis
        aiDiagnosis: diagnosis,
        status: "open",
        associatedPostId: currentDraftId,
        platform: activePlatform,
        brandKitId: activeBrandKitId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: conversation.map(m => ({
          id: m.id,
          senderId: m.role === 'user' ? user?.uid : 'system_ai',
          senderRole: m.role === 'assistant' ? 'admin' : 'user',
          content: m.content,
          createdAt: m.timestamp.toISOString()
        }))
      };

      await setDoc(doc(db, "tickets", ticketId), ticketData);

      // Save to bugReports with diagnosis for "AI Developer" button
      await addDoc(collection(db, "bugReports"), {
        userId: user?.uid,
        userEmail: auth.currentUser?.email,
        draftId: currentDraftId || null,
        postId: currentDraftId || null,
        platform: activePlatform,
        brandKitId: activeBrandKitId,
        title: generatedTitles[activePlatform] || "Cím nélkül",
        content: generatedContents[activePlatform] || "",
        formData: formData,
        type: activePostType.label,
        description: conversation[1]?.content || "AI által diagnosztizált hiba",
        aiDiagnosis: diagnosis,
        status: "open",
        createdAt: serverTimestamp(),
      });

      toast.success("Hibazejelentés elküldve a technikai elemzéssel!");
      setIsBugDiagnosisModalOpen(false);
    } catch (e) {
      console.error("Failed to submit diagnosed bug", e);
      toast.error("Hiba történt a küldés során.");
    }
  };

  const handleReportBug = async () => {
    if (!reportDescription.trim()) {
      toast.error("Kérlek írd le a problémát!");
      return;
    }
    try {
      // 1. Save as a standard bug report for the dev team
      await addDoc(collection(db, "bugReports"), {
        userId: user?.uid,
        userEmail: auth.currentUser?.email,
        draftId: currentDraftId,
        postId: currentDraftId,
        platform: activePlatform,
        brandKitId: activeBrandKitId,
        itemPath: `users/${user?.uid}/brandKits/${activeBrandKitId}/${activePlatform}/${currentDraftId}`,
        title: generatedTitles[activePlatform] || "Cím nélkül",
        content: generatedContents[activePlatform] || "",
        image: generatedImages[activePlatform] || null,
        slides: generatedSlides[activePlatform] || [],
        researchContent: researchData[activePlatform] || "",
        formData: formData,
        type: activePostType.label,
        description: reportDescription,
        status: "open",
        createdAt: serverTimestamp(),
      });

      // 2. Create a ticket to trigger the AI learning process
      const ticketId = `bug_${Date.now()}`;
      const subject = `Hiba jelentés (${activePlatform}): ${generatedTitles[activePlatform] || "Cím nélkül"}`;
      
      const ticketData = {
        id: ticketId,
        userId: user?.uid,
        userEmail: auth.currentUser?.email || "",
        userName: profileData?.displayName || user?.displayName || "Felhasználó",
        subject: subject,
        message: reportDescription,
        status: "open",
        associatedPostId: currentDraftId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [
          {
            id: `msg_${Date.now()}`,
            senderId: user?.uid,
            senderRole: "user",
            content: reportDescription,
            createdAt: new Date().toISOString(),
          },
        ],
      };

      await setDoc(doc(db, "tickets", ticketId), ticketData);

      // 3. Trigger AI Analysis for automated learning
      
      const fallbackTopic = formData.topic || 
          formData.offer_what || 
          formData.product_name || 
          formData.event_name || 
          formData.news_topic || 
          formData.story_topic || 
          "Nincs megadva";

      const postItemInfo = {
        id: currentDraftId,
        content: generatedContents[activePlatform] || "",
        title: generatedTitles[activePlatform] || "",
        platform: activePlatform,
        brandKitId: activeBrandKitId,
        userId: user?.uid,
        sourceContent: fallbackTopic
      } as Partial<GeneratedContent>;

      // We start this in background so it doesn't block the UI
      analyzeAndRespondToTicket(
        ticketId,
        subject,
        reportDescription,
        postItemInfo,
      ).then((result) => {
        if (result && result.canAutoFix && result.learningSummary) {
          console.log("AI learned from this report:", result.learningSummary);
          toast.success("Az AI tanult a visszajelzésedből! Próbáld meg újra legenerálni a posztot.");
        }
      });

      toast.success(
        "Hibajelenetés elküldve! Az AI elemezi a hibát és tanul belőle a következő generáláshoz.",
      );
      setIsReportBugModalOpen(false);
      setReportDescription("");
    } catch (e) {
      console.error("Failed to submit bug report", e);
      toast.error("Hiba történt a küldés során.");
    }
  };

  const handleAccept = () => {
    if (!connectedPlatforms[activePlatform]) {
      toast.error(
        `A ${PLATFORM_CONFIGS.find((p) => p.id === activePlatform)?.label} fiók nincs összekapcsolva. Kérlek kapcsold össze a profilodban.`,
      );
      // TODO: Pathfix integration will handle this. For now, we don't block the flow.
    }
    setIsApprovalModalOpen(true);
  };

  const confirmApproval = async () => {
    if (!user || !activeBrandKitId || !currentDraftId) {
      toast.error("Hiba: A piszkozat nem található.");
      return;
    }

    setIsGenerating(true);
    try {
      const path = `users/${user.uid}/brandKits/${activeBrandKitId}/${activePlatform}`;
      const docRef = doc(db, path, currentDraftId);

      const updateData: any = {
        status: approvalMode === "now" ? "posztolva" : "időzítve",
        updatedAt: new Date().toISOString(),
      };

      if (approvalMode === "scheduled") {
        updateData.scheduledAt = new Date(scheduledDate).toISOString();
      }

      await updateDoc(docRef, updateData);

      // Sync to calendar summary to update status and any final content/image
      const currentContent = generatedContents[activePlatform];
      const currentTitle = generatedTitles[activePlatform];
      const currentSlides = generatedSlides[activePlatform];
      const currentImages = generatedImages[activePlatform];

      await syncCalendarSummary(user.uid, activeBrandKitId, currentDraftId, {
        ...updateData,
        content: currentContent,
        title: currentTitle,
        slides: currentSlides,
        images: currentImages,
        image: (currentImages && currentImages.length > 0) ? currentImages[0] : null,
        platform: activePlatform
      });

      toast.success(
        approvalMode === "now"
          ? "Tartalom sikeresen posztolva!"
          : "Tartalom sikeresen időzítve!",
      );
      setIsApprovalModalOpen(false);

      // Clear generated content to show success/reset
      // setGeneratedContents(prev => ({ ...prev, [activePlatform]: '' }));
    } catch (error) {
      console.error("Approval error:", error);
      toast.error("Hiba történt a jóváhagyás során.");
    } finally {
      setIsGenerating(false);
      setGenerationStep(null);
    }
  };

  // Filter style profile fields based on active platform
  const filteredStyleFields = useMemo(() => {
    return STYLE_PROFILE_FIELDS.filter(
      (f) => !f.platform || f.platform === activePlatform,
    );
  }, [activePlatform]);

  // Dynamic credit cost calculation using the unified credit manager
  const creditCostResult = useMemo(() => {
    return calculateCredits({
      platform: activePlatform,
      postTypeId: activePostType.id,
      formData: formData,
      isFullCampaign: appMode === "campaign"
    });
  }, [activePlatform, activePostType.id, formData, appMode]);

  const creditCost = creditCostResult.total_cost;

  // Handle form steps dynamically for all platforms
  const formSteps = useMemo(() => {
    let formFields = [...(activePostType?.fields || [])].filter((f) => !!f);

    // If files are uploaded, make fields clear
    if (uploadedFiles.length > 0) {
      formFields = formFields.map((field) => {
        return {
          ...field,
          label: `${field.label}`,
        };
      });
    }

    if (activePlatform === "wordpress") {
      return [
        { label: "Téma & Fókusz", fields: formFields.slice(0, 3) },
        { label: "Struktúra", fields: formFields.slice(3, 6) },
        { label: "SEO & Meta", fields: formFields.slice(6) },
      ];
    }

    const totalFields = formFields.length;
    if (totalFields <= 3) {
      return [{ label: "Beállítások", fields: formFields }];
    } else if (totalFields <= 5) {
      return [
        { label: "Alapok", fields: formFields.slice(0, 3) },
        { label: "Részletek", fields: formFields.slice(3) },
      ];
    } else {
      const third = Math.ceil(totalFields / 3);
      return [
        { label: "Alapok", fields: formFields.slice(0, third) },
        { label: "Részletek", fields: formFields.slice(third, third * 2) },
        { label: "Extrák", fields: formFields.slice(third * 2) },
      ];
    }
  }, [activePlatform, activePostType, uploadedFiles]);

  // Update active post type when platform changes
  useEffect(() => {
    const platform = PLATFORM_CONFIGS.find((p) => p.id === activePlatform);
    if (platform) {
      setActivePostType(platform.postTypes[0]);
      
      // Preserve existing data, only fill in defaults from brand kit or requirements
      setFormData(prev => ({
        ...prev,
        // Map old keys to new if they exist to prevent UI breakage during transition
        targetAudience: prev.targetAudience || prev.audience || prev.target_audience || prev.offer_for_whom || prev.audience_role || activeBrandKit?.targetAudience || "",
        keywords: prev.keywords || prev.primary_keywords || [],
        imageSource: prev.imageSource || prev.image_source || "ai",
        hasImage: prev.hasImage !== undefined ? prev.hasImage : true,
      }));
      
      setCurrentStep(0);
    }
  }, [activePlatform, activeBrandKit]);

  const isStepValid = useMemo(() => {
    // If using file source, validate file and content first
    if (generationSource === "file") {
      const hasFile = uploadedFiles.length > 0;
      const hasContent = fileAnalysis?.trim().length > 0 || (formData.file_instruction && formData.file_instruction.trim().length > 0);
      if (!hasFile || !hasContent) return false;
    }

    // Every field in the current step must be filled if required
    if (!formSteps[currentStep]) return true;
    return formSteps[currentStep].fields.every((field) => {
      if (!field || !field.required) return true;
      if (field.condition && !field.condition(formData)) return true;
      
      const value = formData[field.id];
      if (value === undefined || value === null) return false;
      if (typeof value === "string") return value.trim().length > 0;
      if (Array.isArray(value)) return value.length > 0;
      return true;
    });
  }, [formSteps, currentStep, formData, generationSource, uploadedFiles, fileAnalysis]);

  const handleInputChange = (fieldId: string, value: any) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = async () => {
          try {
            const resizedImage = await resizeImage(
              reader.result as string,
              800,
              0.7,
            );
            setGeneratedImages((prev) => {
              const current = prev[activePlatform] || [];
              return {
                ...prev,
                [activePlatform]: [...current, resizedImage],
              };
            });
          } catch (error) {
            console.error("Image resize failed", error);
            setGeneratedImages((prev) => {
              const current = prev[activePlatform] || [];
              return {
                ...prev,
                [activePlatform]: [...current, reader.result as string],
              };
            });
          }
        };
        reader.readAsDataURL(file as File);
      });
    }
  };

  const handleSlideTextRegenerate = async (index: number) => {
    if (!user) return;

    const costResult = calculateCredits({
      platform: activePlatform,
      postTypeId: activePostType.id,
      formData: formData,
      isRegeneration: true,
      regenerationType: "text",
    });

    setIsGenerating(true);
    setGenerationStep("Slide szöveg újragenerálása...");
    let reservationId: string | undefined;

    try {
      const reserveResult = await reserveCredits(user.uid, costResult, {
        description: `Carousel slide szöveg újragenerálás (folyamatban)`,
        platform: activePlatform,
      });

      if (!reserveResult.success || !reserveResult.reservationId) {
        toast.error(reserveResult.message === "Insufficient credits" ? "Nincs elég kredited a szöveg újragenerálásához!" : reserveResult.message);
        setIsGenerating(false);
        setGenerationStep(null);
        return;
      }
      reservationId = reserveResult.reservationId;

      const currentSlides = generatedSlides[activePlatform] || [];
      const slide = currentSlides[index];
      const prompt = `Írd újra ezt a carousel slide szöveget egy friss, új megközelítéssel. 
      Eredeti szöveg: ${slide.text}
      Slide funkciója/promptja: ${slide.imagePrompt}
      
      Csak az új szöveget add vissza, maximum 150 karakterben, HTML nélkül.`;
      
      const newText = await generateAIText(prompt);
      if (newText) {
        // Success! Finalize credits
        await finalizeCredits(user.uid, reservationId, costResult);

        setGeneratedSlides((prev) => {
          const slides = [...(prev[activePlatform] || [])];
          if (slides[index]) {
            slides[index] = { ...slides[index], text: newText.trim() };
          }
          return { ...prev, [activePlatform]: slides };
        });

        toast.success(`Szöveg újragenerálva!`);
      } else {
        throw new Error("Sikertelen generálás");
      }
    } catch (error: any) {
      console.error("Failed to regenerate slide text", error);
      if (reservationId) {
        await rollbackCredits(user.uid, reservationId, error.message || "Szöveg regenerálási hiba");
      }
      toast.error("Hiba a szöveg generálása közben.");
    } finally {
      setIsGenerating(false);
      setGenerationStep(null);
    }
  };

  const handleSlidePromptChange = (index: number, prompt: string, text?: string, description?: string) => {
    setGeneratedSlides((prev) => {
      const currentSlides = prev[activePlatform] || [];
      const newSlides = [...currentSlides];
      if (newSlides[index]) {
        newSlides[index] = { ...newSlides[index], imagePrompt: prompt };
        if (text !== undefined) {
          newSlides[index].text = text;
        }
        if (description !== undefined) {
          newSlides[index].description = description;
        }
      }
      return { ...prev, [activePlatform]: newSlides };
    });
  };

  const handleSlideImageRegenerate = async (index: number, prompt: string) => {
    if (!user) return;

    const costResult = calculateCredits({
      platform: activePlatform,
      postTypeId: activePostType.id,
      formData: formData,
      isRegeneration: true,
      regenerationType: "carousel_slide_image",
    });

    setIsGenerating(true);
    setGenerationStep("Kép újragenerálása...");

    try {
      const imageUrl = await wrappedGenerateAIImage(
        prompt || "Modern professional social media image",
        "1:1",
      );
      if (imageUrl) {
        // Success! Now deduct credits
        let thumbnail = null;
        if (imageUrl && imageUrl.startsWith("data:image")) {
          try {
            thumbnail = await resizeImage(imageUrl, 200, 0.6);
          } catch (e) {
            console.error("Thumbnail resize failed", e);
          }
        } else {
          thumbnail = imageUrl;
        }

        const deduction = await deductCredits(user.uid, costResult, {
          description: `Carousel slide kép újragenerálás`,
          platform: activePlatform,
          thumbnail: thumbnail
        });

        if (!deduction.success) {
          toast.error(deduction.message === "Insufficient credits" ? "Nincs elég kredited a kép újragenerálásához!" : deduction.message);
          return;
        }

        setGeneratedSlides((prev) => {
          const currentSlides = prev[activePlatform] || [];
          const newSlides = [...currentSlides];
          if (newSlides[index]) {
            newSlides[index] = { ...newSlides[index], image: imageUrl };
          }
          return { ...prev, [activePlatform]: newSlides };
        });

        toast.success(`Kép újragenerálva! Levonva: ${costResult.total_cost} kredit.`);
      }
    } catch (error) {
      console.error("Image regeneration failed:", error);
      toast.error("Hiba a kép generálása közben.");
    } finally {
      setIsGenerating(false);
      setGenerationStep(null);
    }
  };

  const handleHistoryEditSave = async () => {
    if (!user || !editingHistoryItem) return;

    setIsSavingHistory(true);
    const path = `users/${user.uid}/brandKits/${editingHistoryItem.brandKitId}/${editingHistoryItem.platform}`;

    try {
      const contentPkg = ensureContentPackage(editHistoryContent);
      const updateData: any = {
        content: contentPkg.html,
        markdown: contentPkg.markdown,
        plainText: contentPkg.plain,
        image: editHistoryImage,
        images: editHistoryImage ? [editHistoryImage] : [],
        slides: editHistorySlides,
      };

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

      await updateDoc(doc(db, path, editingHistoryItem.id), updateData);
      
      const updatedItem = {
        ...editingHistoryItem,
        ...updateData
      };
      
      await syncCalendarSummary(user.uid, editingHistoryItem.brandKitId, editingHistoryItem.id, updatedItem);
      
      toast.success("Tartalom sikeresen frissítve!");
      setEditingHistoryItem(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setIsSavingHistory(false);
    }
  };

  const handleMagicFill = async () => {
    if (!activeBrandKit) {
      toast.error("Válassz brand profilt a Magic Fill használatához!");
      return;
    }

    try {
      setIsGenerating(true);
      setGenerationStep("AI Varázsló: Adatok generálása...");

      const fieldsDescription = activePostType.fields
        .map(f => `- ${f.label} (id: ${f.id}, típus: ${f.type}${f.options ? `, opciók: ${f.options.map(o => o.value).join(', ')}` : ''})`)
        .join('\n');
      
      const prompt = `
      Te egy SmartPhases Stúdió marketing szakértője vagy. A feladatod egy űrlap automatikus kitöltése egy social media poszthoz.
      
      Brand profil: ${activeBrandKit.name} (${activeBrandKit.industry || 'Ismeretlen iparág'})
      Célközönség: ${activeBrandKit.targetAudience || 'Általános'}
      Hangnem: ${activeBrandKit.tone || 'Szakmai'}
      
      Platform: ${activePlatform}
      Tartalom típusa: ${activePostType.label}
      
      Töltsd ki az alábbi mezőket kreatív, de a márkához illő adatokkal:
      ${fieldsDescription}
      - Kép/Videó hozzáadása (id: hasImage, típus: boolean) - Legyen true, ha az adott platformon előnyös a vizuális tartalom.
      - Kép forrása (id: imageSource, típus: select, opciók: ai, upload, library) - Ha a platformnál releváns (pl. Facebook, Instagram) és a hasImage true, preferáld az 'ai'-t!
      - AI képgeneráló prompt (id: imagePrompt, típus: textarea) - KÖTELEZŐ, ha az imageSource 'ai'. Gyönyörű, rendkívül részletes, profi, ANGOL NYELVŰ prompt a dall-e 3 / midjourney stílusában, amely a poszt tartalmához tökéletesen illő képet ír le. Ne használj idézőjeleket, csak a leírást.
      - SEO Optimalizálás (id: seoOptimization, típus: boolean) - Legyen true, ha a poszt típusa alapján releváns (pl. blog cikk, YouTube videó, weboldal SEO).
      
      FONTOS: Mindig állíts be 'abTesting: true' értéket, hogy 3 variációt készítsünk!
      
      Kizárólag egy tiszta JSON formátumot adj vissza, promptok vagy magyarázat nélkül. 
      A kulcsok legyenek a mező azonosítók (id), az értékek a generált tartalom.
      - select típusnál csak a megadott opciók közül válassz.
      - boolean/checkbox típusnál true/false értéket adj.
      - A szöveges mezők legyenek meggyőzőek és szakmaiak.
      `;

      const aiResponse = await generateAIText(prompt);
      const cleanedResponse = (aiResponse || "").replace(/```json/g, '').replace(/```/g, '').trim();
      
      let parsedData;
      try {
        parsedData = JSON.parse(cleanedResponse);
      } catch (e) {
        console.error("Magic Fill JSON parse error:", aiResponse);
        throw new Error("Nem sikerült érvényes adatokat generálni.");
      }

      setFormData(prev => ({
        ...prev,
        ...parsedData,
        abTesting: true // Force A/B testing for Magic Fill
      }));

      toast.success("AI kitöltés sikeres!");
      setIsGenerating(false);
      setGenerationStep(null);

    } catch (error: any) {
      console.error("Magic Fill error:", error);
      toast.error(error.message || "Váratlan hiba az AI kitöltés során.");
      setIsGenerating(false);
      setGenerationStep(null);
    }
  };

  const handleGenerate = async () => {
    if (!user) {
      toast.error("Nem vagy bejelentkezve!");
      return;
    }

    if ((formData.imageSource === "upload" || formData.image_source === "upload_existing" || formData.imageSource === "library") && (!generatedImages[activePlatform] || generatedImages[activePlatform].length === 0)) {
      toast.error("Kérlek tölts fel vagy válassz ki egy borítóképet a Médiatárból, vagy használd az AI generálást!");
      return;
    }

    // 0. START CREDIT RESERVATION
    const costResult = calculateCredits({
      platform: activePlatform,
      postTypeId: activePostType.id,
      formData: formData
    });

    let reservationId: string | undefined;

    try {
      const reserveResult = await reserveCredits(user.uid, costResult, {
        description: `${activePlatform.charAt(0).toUpperCase() + activePlatform.slice(1)} poszt generálás (folyamatban)`,
        platform: activePlatform
      });

      if (!reserveResult.success || !reserveResult.reservationId) {
        toast.error(reserveResult.message);
        return;
      }
      reservationId = reserveResult.reservationId;
    } catch (e: any) {
      toast.error("Kredit foglalás nem sikerült: " + e.message);
      return;
    }

    setIsGenerating(true);
    setGenerationStep("Adatok feldolgozása...");

    const normalizedData = normalizeFormData(formData, activeBrandKit);

    // Clear current platform's content before generating
    setGeneratedContents((prev) => ({ ...prev, [activePlatform]: "" }));
    setGeneratedTitles((prev) => ({ ...prev, [activePlatform]: "" }));
    if (normalizedData.imageSource !== "upload" && normalizedData.imageSource !== "library") {
      setGeneratedImages((prev) => ({ ...prev, [activePlatform]: [] }));
    }
    setGeneratedCreditCosts((prev) => ({ ...prev, [activePlatform]: 0 }));
    setResearchData((prev) => ({ ...prev, [activePlatform]: "" }));
    setResearchSources((prev) => ({ ...prev, [activePlatform]: [] }));

    try {
      // Define researchTopic here so it's accessible throughout the generation process
      let researchTopic = normalizedData.topic || "Kreatív tartalom";

      let currentResearchData = "";
      let currentResearchSources: string[] = [];
      let fileContext = "";

      // 0. Process uploaded files if any
      if (uploadedFiles.length > 0) {
        if (fileAnalysis) {
          fileContext = fileAnalysis;
        } else {
          setGenerationStep("Feltöltött fájlok feldolgozása...");
          const filePrompt = `Kérlek elemezd a csatolt fájlokat. 
          ${formData.file_instruction ? `A felhasználó kérése: ${formData.file_instruction}` : "Foglald össze a tartalmukat és emeld ki a legfontosabb információkat, amik hasznosak lehetnek egy közösségi média poszt megírásához."}`;

          try {
            fileContext = await generateAIText(filePrompt, uploadedFiles);
          } catch (e) {
            console.error("Failed to process uploaded files:", e);
            toast.error(
              "Hiba történt a fájlok feldolgozása során, de a generálás folytatódik.",
            );
          }
        }
      }

      // 1. Research phase via Backend (Always enabled)
      setGenerationStep("Kutatási fázis...");

      // Fetch AI Intelligence/Learnings early to influence research too
      const intelligence = await getSystemIntelligence(activePlatform);

      try {
        const user = auth.currentUser;
        if (!user) throw new Error("Nem vagy bejelentkezve!");
        const idToken = await user.getIdToken(true);
        
        const researchPrompt = `
          Kérlek végezz alapos kutatást a következő témában: ${researchTopic}
          
          Célközönség: ${normalizedData.targetAudience || "Nincs megadva"}
          Kulcsszavak: ${normalizedData.keywords.join(", ") || "Nincs megadva"}
          
          Fontos: A kutatás a TÉMÁRÓL szóljon, ne a közösségi média platformról (${activePlatform}). 
          Olyan tényeket, adatokat és érdekességeket gyűjts, amik segítik a tartalomgyártást.
          
          ${normalizedData.sharedLink ? `MEGOSZTOTT LINK / FORRÁS (KÖTELEZŐ ELEMEZNI): ${normalizedData.sharedLink}` : ""}
          ${normalizedData.sourceText ? `További információk: ${normalizedData.sourceText}` : ""}
          ${fileContext ? `\n\nFONTOS: A FELTÖLTÖTT FÁJLOK TARTALMA A LEGFONTOSABB FORRÁS, KÉRLEK KIZÁRÓLAG ÉS SZIGORÚAN EBBŐL ÉPÍTKEZZ ELSŐSORBAN A KUTATÁSHOZ:\n${fileContext}` : ""}
          ${intelligence ? `\nRENDSZERSZINTŰ TANULSÁGOK ÉS SZABÁLYOK A KUTATÁSHOZ:\n${intelligence}` : ""}
        `;

        const researchResponse = await fetch("/api/research", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({ prompt: researchPrompt }),
        });

        if (researchResponse.ok) {
          const data = await researchResponse.json();
          currentResearchData = data.research;
          currentResearchSources = data.citations || [];

          // Parse markdown to HTML for display
          const htmlResearch = await marked.parse(currentResearchData || "");
          setResearchData((prev) => ({
            ...prev,
            [activePlatform]: htmlResearch,
          }));
          setResearchSources((prev) => ({
            ...prev,
            [activePlatform]: currentResearchSources,
          }));
        } else {
          const errorData = await researchResponse.json().catch(() => ({}));
          console.error(
            "Research API failed:",
            researchResponse.status,
            errorData,
          );
          toast.error(`A kutatás nem sikerült (${researchResponse.status}). A generálás kutatási adatok nélkül folytatódik.`);
        }
      } catch (error: any) {
        console.error("Research failed:", error);
        toast.error(`Hiba a kutatás során: ${error.message}. A generálás kutatási adatok nélkül folytatódik.`);
      }

    // 2. Initial generation (Frontend -> Backend)
    const isWordpress = activePlatform === "wordpress";
    const isCarousel = activePlatform === "instagram" && activePostType.id === "ig_carousel";
    
    // Reset current draft ID for a new generation flow
    setCurrentDraftId(null);

    let text = "";
    let title = "";
    let slides: CarouselSlide[] = [];
    let jsonResult: NormalizedAIResponse | null = null;
    let finalVariations: string[] = [];

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Nem vagy bejelentkezve!");
      const idToken = await user.getIdToken(true);
      
      const brandSettings = {
        ...styleProfile,
        grammaticalPerson: styleProfile.tone || 'Egyes szám első személyben ír',
        tone: styleProfile.tone,
      };

      // Force 3 variations in prompt if abTesting is enabled
      const abPromptSuffix = normalizedData.abTesting ? "\nFONTOS: Generálj pontosan 3 különböző variációt a 'variations' tömbbe!" : "";

      const originalTask = `
        Platform: ${activePlatform}
        Topic/Data: ${JSON.stringify(normalizedData)}
        Style: ${JSON.stringify(brandSettings)}
        Context: ${(currentResearchData || "").substring(0, 1000)}${abPromptSuffix}
      `;

      const data = await generateWithValidationRetry({
        idToken,
        originalPrompt: originalTask,
        validator: validateAndParseAIResponse,
        generate: async (promptText) => {
          const resp = await fetch("/api/refine", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
            body: JSON.stringify({
              content: currentResearchData + (fileContext ? `\n\nFELTÖLTÖTT FÁJLOK TARTALMA:\n${fileContext}` : "") + intelligence,
              platform: activePlatform,
              style: brandSettings,
              isWordpress,
              isCarousel,
              formData: normalizedData, 
              abTesting: normalizedData.abTesting,
              seoOptimization: normalizedData.seoOptimization,
              useJsonSchema: true,
              prompt: promptText === originalTask ? undefined : promptText
            }),
          });
          if (!resp.ok) {
            const err = await resp.json().catch(() => ({}));
            throw new Error(err.error || `HTTP ${resp.status}`);
          }
          const resJson = await resp.json();
          return typeof resJson.content === "string" ? resJson.content : JSON.stringify(resJson.content);
        },
        repair: async (malformed, schema) => {
          const resp = await fetch("/api/repair", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
            body: JSON.stringify({ malformedContent: malformed, schemaInstructions: schema })
          });
          if (!resp.ok) throw new Error("Repair failed");
          const resJson = await resp.json();
          return resJson.content;
        }
      });

      jsonResult = { ...data, markdown: data.content } as NormalizedAIResponse;
      text = data.content || "";
      title = data.title || "";
      // Clean up slides if not a carousel to avoid "multi-slide" issues for Facebook link shares etc.
      if (!isCarousel) {
        slides = [];
      } else {
        slides = (data.slides || []).map((s: any, idx: number) => ({
          id: String(idx + 1),
          title: s.title || "",
          text: s.text || "",
          imagePrompt: s.image || s.text || "",
          image: null,
          fontFamily: "'Inter', sans-serif",
          fontSize: 24,
          textColor: "#ffffff",
          textAlign: "center",
          textPosition: "middle",
          overlayOpacity: 40
        }));
      }
      
      if (normalizedData?.abTesting && data.variations && data.variations.length > 0) {
        finalVariations = data.variations.map(v => v.content);
      } else {
        finalVariations = [text];
      }
    } catch (error) {
      console.error("Generation failed:", error);
      throw error;
    }

    setGenerationStep("Tartalom ellenőrzése és véglegesítése...");

      // 3. Verification phase (Optional but still used for quality)
      if (text) {
        setGenerationStep("Tartalom ellenőrzése...");
        try {
          const idToken = await user.getIdToken(true);
          const resp = await fetch("/api/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
            body: JSON.stringify({
              content: JSON.stringify(jsonResult),
              platform: activePlatform,
              originalResearch: currentResearchData + (fileContext ? `\n\nFELTÖLTÖTT FÁJLOK TARTALMA:\n${fileContext}` : ""),
              isJson: true,
              abTesting: normalizedData?.abTesting || false
            }),
          });
          
          if (resp.ok) {
            const resJson = await resp.json();
            // Verification metadata - not replacing the post content
            console.log("Verification result:", resJson);
            if (resJson.notes) {
              // Optionally we could show a warning toast if not verified
              if (resJson.verified === false) {
                 toast.error("Tényellenőrzés: Lehetséges pontatlanságokat találtunk.", { icon: "⚠️" });
              }
            }
          } else {
            console.warn("Verification API failed, skipping verification step.");
          }
        } catch (error) {
          console.error("Verification error:", error);
        }
      }

      // 4. Create ViewModels for consistent non-brittle rendering
      const mainViewModel = prepareContentForPreview(jsonResult as AIContentResponse);
      const variationViewModels = (jsonResult.variations || []).length > 0
        ? (jsonResult.variations || []).map(v => prepareContentForPreview({ 
            ...jsonResult, 
            content: v.content, 
            caption: v.caption,
            title: v.title || jsonResult.title,
            variations: [] // Avoid recursion
          }))
        : [mainViewModel];

      setGeneratedViewModels((prev) => ({
        ...prev,
        [activePlatform]: variationViewModels,
      }));
      setSelectedVariationIndex((prev) => ({ ...prev, [activePlatform]: 0 }));

      const contentPackage = createContentPackage(text || "");
      const variationPackages = finalVariations.length > 0 
        ? finalVariations.map(v => createContentPackage(v))
        : [contentPackage];

      setGeneratedVariations((prev) => ({
        ...prev,
        [activePlatform]: variationPackages,
      }));
      setSelectedVariationIndex((prev) => ({ ...prev, [activePlatform]: 0 }));
      setGeneratedContents((prev) => ({
        ...prev,
        [activePlatform]: variationPackages[0],
      }));
      setGeneratedTitles((prev) => ({ ...prev, [activePlatform]: title }));

      let finalImageUrl = null;
      let finalSlides = slides;
      let actualCostResult: CreditCostResult = { 
        ...creditCostResult,
        breakdown: [...creditCostResult.breakdown]
      };

      // 4. Generate Image(s) if requested
      const wantsAIImage = normalizedData.imageSource === "ai";
      if (wantsAIImage) {
        setGenerationStep("Képek generálása...");
        if (isCarousel) {
          const updatedSlides = [];
          for (let i = 0; i < slides.length; i++) {
            const slide = slides[i];
            setGenerationStep(`Képek generálása (${i + 1}/${slides.length})...`);
            try {
              const imagePrompt = slide.imagePrompt || `Visual for carousel slide: ${slide.text}`;
              const slideImage = await wrappedGenerateAIImage(imagePrompt, "1:1");
              if (slideImage) {
                updatedSlides.push({ ...slide, image: slideImage });
              } else {
                throw new Error("Image generation returned null");
              }
            } catch (e) {
              console.error(`Slide ${i} image failed:`, e);
              updatedSlides.push(slide);
              // Deduct image cost from breakdown if it failed
              actualCostResult.total_cost -= PRICING.ADDITIONAL.ai_image_carousel_per_slide;
              actualCostResult.breakdown.push({ item: `Slide ${i+1} kép hiba (visszatérítve)`, credits: -PRICING.ADDITIONAL.ai_image_carousel_per_slide });
            }
          }
          finalSlides = updatedSlides;
          setGeneratedSlides((prev) => ({ ...prev, [activePlatform]: updatedSlides }));
          
          const slideImages = updatedSlides.filter(s => s.image).map(s => s.image as string);
          if (slideImages.length > 0) {
            setGeneratedImages((prev) => ({ ...prev, [activePlatform]: slideImages }));
            finalImageUrl = slideImages[0];
          }
        } else {
          let aspectRatio = normalizedData.aspectRatio || "1:1";
          if (activePlatform === "instagram" && ["ig_reel", "ig_story"].includes(activePostType.id)) aspectRatio = "9:16";
          else if (activePlatform !== "instagram") aspectRatio = "16:9";

          const cleanText = (text || "").replace(/<[^>]*>?/gm, "").substring(0, 150);
          const imagePrompt = normalizedData.imagePrompt || `Professional photograph for: ${normalizedData.topic || cleanText}`;
          
          try {
            const imageUrl = await wrappedGenerateAIImage(imagePrompt, aspectRatio);
            if (imageUrl) {
              finalImageUrl = imageUrl;
              setGeneratedImages((prev) => ({ ...prev, [activePlatform]: [imageUrl] }));
            } else {
              throw new Error("Single AI image generation failed");
            }
          } catch (e) {
            console.error("Single image generation failed:", e);
            actualCostResult.total_cost -= PRICING.ADDITIONAL.ai_image;
            actualCostResult.breakdown.push({ item: "AI Kép hiba (visszatérítve)", credits: -PRICING.ADDITIONAL.ai_image });
          }
        }
      } else {
        if (["upload", "upload_existing", "library"].includes(normalizedData.imageSource)) {
          finalImageUrl = (generatedImages[activePlatform] && generatedImages[activePlatform].length > 0) ? generatedImages[activePlatform][0] : null;
        }
        setGeneratedSlides((prev) => ({ ...prev, [activePlatform]: slides }));
      }

      // Finalize credit cost (for UI display)
      setGeneratedCreditCosts((prev) => ({
        ...prev,
        [activePlatform]: actualCostResult.total_cost,
      }));

      toast.success(`Sikeres generálás!`);

      // Auto-save to history (Includes credit deduction now)
      let imagesToSave: string[] = [];
      if (isCarousel && finalSlides) {
        imagesToSave = finalSlides.filter(s => s.image).map(s => s.image as string);
      } else if (finalImageUrl) {
        imagesToSave = Array.isArray(finalImageUrl) ? finalImageUrl : [finalImageUrl];
      }
      
      await saveGeneratedContent(
        variationPackages[0],
        title || "",
        imagesToSave,
        formData,
        finalSlides,
        actualCostResult,
        currentResearchData,
        currentResearchSources,
        normalizedData,
        reservationId // New parameter
      );

      setShowResults(true);
    } catch (error: any) {
      console.error("Generation error:", error);
      
      // ROLLBACK credits on any major failure
      if (reservationId) {
        await rollbackCredits(user.uid, reservationId, error.message || "Ismeretlen hiba");
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Hiba történt a generálás során. Kérlek próbáld újra.",
      );
    } finally {
      setIsGenerating(false);
      setGenerationStep(null);
    }
  };

  const copyToClipboard = (mode: 'full' | 'caption' | 'slides' = 'full') => {
    const vms = generatedViewModels[activePlatform];
    const currentIndex = selectedVariationIndex[activePlatform] || 0;
    const vm = vms?.[currentIndex];

    if (vm) {
      const text = formatForClipboard(vm, mode);
      navigator.clipboard.writeText(text);
      toast.success("Másolva a vágólapra!");
    } else {
      const contentObj = generatedContents[activePlatform];
      if (contentObj) {
        navigator.clipboard.writeText(contentObj.plain);
        toast.success("Másolva a vágólapra!");
      }
    }
  };

  const openBugDiagnosisChat = (item?: any) => {
    if (item && item.platform) {
      setReportingItem(item);
      setIsBugDiagnosisModalOpen(true);
    } else if (editModalData) {
      const itemToReport: GeneratedContent = {
        id: editModalData.id,
        platform: editModalData.platform,
        type: editModalData.type,
        content: editHistoryContent || editModalData.markdown || editModalData.content,
        markdown: editHistoryContent || editModalData.markdown || editModalData.content,
        title: editedTitle || editModalData.title,
        slides: editHistorySlides || editModalData.slides,
        formData: editModalData.formData || formData,
        researchContent: editModalData.researchContent || researchData[editModalData.platform],
        researchSources: editModalData.researchSources || researchSources[editModalData.platform],
        createdAt: editModalData.createdAt,
        status: editModalData.status
      } as any;
      setReportingItem(itemToReport);
      setIsBugDiagnosisModalOpen(true);
    } else if (showResults) {
      const currentVM = (generatedViewModels[activePlatform] || [])[selectedVariationIndex[activePlatform] || 0];
      const itemToReport: GeneratedContent = {
        id: currentDraftId || 'temp',
        platform: activePlatform,
        type: activePostType.label,
        content: currentVM?.renderedHtml || generatedContents[activePlatform] || "",
        markdown: currentVM?.markdownContent || generatedContents[activePlatform] || "",
        title: currentVM?.title || generatedTitles[activePlatform] || "",
        slides: generatedSlides[activePlatform],
        formData: formData,
        researchContent: researchData[activePlatform] || "",
        researchSources: researchSources[activePlatform] || [],
        createdAt: new Date().toISOString(),
        status: 'draft'
      } as any;
      setReportingItem(itemToReport);
      setIsBugDiagnosisModalOpen(true);
    } else {
      setIsBugDiagnosisModalOpen(true);
    }
  };

  // Filtered history
  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const matchesPlatform =
        filterPlatform === "all" || item.platform === filterPlatform;
      const matchesType = filterType === "all" || item.type === filterType;
      const matchesBrandKit =
        filterBrandKitId === "all" || item.brandKitId === filterBrandKitId;
      const matchesCampaign =
        !filterCampaignOnly || item.isCampaignPost === true;

      // Search filter
      const matchesSearch =
        !searchTerm ||
        ((item.plainText || item.content || "").toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.title &&
          item.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.type &&
          item.type.toLowerCase().includes(searchTerm.toLowerCase()));

      // Date filtering
      let matchesDate = true;
      if (filterDateFrom || filterDateTo) {
        const itemDate = item.createdAt
          ? typeof item.createdAt === "string"
            ? new Date(item.createdAt)
            : (item.createdAt as any).toDate
              ? (item.createdAt as any).toDate()
              : new Date(item.createdAt)
          : new Date();
        const itemTime = itemDate.getTime();

        if (filterDateFrom) {
          const fromDate = new Date(filterDateFrom);
          fromDate.setHours(0, 0, 0, 0);
          if (itemTime < fromDate.getTime()) matchesDate = false;
        }

        if (filterDateTo) {
          const toDate = new Date(filterDateTo);
          toDate.setHours(23, 59, 59, 999);
          if (itemTime > toDate.getTime()) matchesDate = false;
        }
      }

      return (
        matchesPlatform &&
        matchesType &&
        matchesBrandKit &&
        matchesCampaign &&
        matchesDate &&
        matchesSearch
      );
    });
  }, [
    history,
    filterPlatform,
    filterType,
    filterBrandKitId,
    filterCampaignOnly,
    filterDateFrom,
    filterDateTo,
    searchTerm,
  ]);

  // Unique types for filter - filtered by selected platform
  const uniqueTypes = useMemo(() => {
    const relevantHistory =
      filterPlatform === "all"
        ? history
        : history.filter((item) => item.platform === filterPlatform);
    const types = new Set(
      relevantHistory.map((item) => item.type).filter(Boolean),
    );
    return Array.from(types).sort();
  }, [history, filterPlatform]);

  // Exit warning for unsaved content
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      // If we have results visible but no draft ID yet (saving in progress or failed)
      if (showResults && !currentDraftId && !isGenerating) {
        e.preventDefault();
        e.returnValue = "Még nem mentettük el a generált posztot. Biztosan elhagyod az oldalt?";
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [showResults, currentDraftId, isGenerating]);

  return (
    <div className="text-foreground font-sans selection:bg-primary/10 min-h-full transition-colors duration-500 relative">
      <div className="w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Full-screen Loading Overlay */}
        {createPortal(
          <AnimatePresence>
            {isGenerating && (
              <div className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-background/90 backdrop-blur-md px-4 sm:px-0">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="flex flex-col items-center w-full"
                >
                  <div className="relative mb-8">
                    <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-lg animate-pulse" />
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                      <Award className="w-6 h-6 text-primary absolute inset-0 m-auto animate-pulse" />
                    </div>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-foreground mb-2 tracking-tight text-center">
                    Az AI éppen alkot...
                  </h2>
                  <p className="text-muted-foreground font-medium text-center text-sm sm:text-base">
                    {generationStep ||
                      "Kutatunk, tervezünk és szöveget írunk neked."}
                  </p>

                  <div className="mt-8 sm:mt-12 w-full max-w-sm sm:max-w-md p-6 bg-white/5 dark:bg-[#0F2E48]/20 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-1000 overflow-hidden">
                    <div className="flex items-center gap-3 mb-3 text-primary font-black uppercase tracking-widest text-[10px]">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>{GENERATOR_TIPS[currentTipIndex].title}</span>
                    </div>
                    <AnimatePresence mode="wait">
                      <motion.p 
                        key={currentTipIndex}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.5 }}
                        className="text-xs sm:text-sm font-medium leading-relaxed italic opacity-90 text-foreground break-words"
                      >
                        "{GENERATOR_TIPS[currentTipIndex].description}"
                      </motion.p>
                    </AnimatePresence>
                  </div>

                  <div className="mt-8 flex gap-3">
                    <div className="w-2 h-2 bg-primary rounded-lg animate-bounce [animation-delay:-0.3s]" />
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}

        {/* Header with Mode Toggle */}
        <header className="mb-8 mt-2 sm:mb-12 sm:mt-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1 sm:space-y-2">
              <div className="flex items-center gap-3 font-black text-[9px] sm:text-[10px] uppercase tracking-[0.4em] text-primary opacity-60">
                <div className="w-8 sm:w-12 h-[2px] bg-primary rounded-full" />
                Creator
              </div>
              <div className="flex items-center justify-between gap-4">
                <h1 className="text-3xl sm:text-5xl md:text-7xl font-black tracking-tighter leading-[1.1] uppercase break-words w-full">
                  Szia, <span className="text-primary">{profileData?.name || "Felhasználó"}</span>!
                </h1>
                <button 
                  onClick={() => window.location.reload()}
                  className="p-2 sm:p-3 bg-primary/5 hover:bg-primary/10 rounded-xl sm:rounded-2xl transition-all border border-primary/10 flex-shrink-0"
                  title="Oldal frissítése"
                >
                  <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                </button>
              </div>
              <p className="text-sm sm:text-base font-medium max-w-xl leading-relaxed opacity-70 mt-2 sm:mt-4">
                Készen állsz a mai tartalomgyártásra? Válassz egy módot és kezdjük el az alkotást a SmartPhases Stúdióban.
              </p>
              {profileData && (profileData.credits || 0) < 20 && (
                <div className="p-6 bg-destructive/5 dark:bg-destructive/10 border border-destructive/20 rounded-[32px] flex items-center justify-between gap-6 shadow-xl w-full lg:w-auto mt-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-destructive/10 rounded-2xl flex items-center justify-center text-destructive">
                      <AlertCircle className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black uppercase tracking-tight text-foreground">Kreditfigyelmeztetés</h4>
                      <p className="text-xs font-bold opacity-60">Már csak {profileData.credits || 0} kredited maradt.</p>
                    </div>
                  </div>
                  <Link
                    to="/profile?buy=true"
                    className="bg-destructive text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-destructive/90 transition-all shadow-lg shadow-destructive/20 active:scale-95 whitespace-nowrap"
                  >
                    Feltöltés
                  </Link>
                </div>
              )}
            </div>

            <div className="flex flex-row items-center gap-1 glass-card p-1 rounded-2xl shadow-sm shadow-primary/5 w-full sm:w-auto relative z-10">
              <button
                onClick={() => setAppMode("single")}
                className={`flex-1 px-4 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-[0.1em] transition-all duration-500 active:scale-[0.98] ${appMode === "single" ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-105 z-10" : "text-muted-foreground hover:text-foreground hover:bg-white/5 dark:hover:bg-[#0F2E48]/5"}`}
              >
                Egyedi Poszt
              </button>
              <button
                onClick={() => setAppMode("campaign")}
                className={`flex-1 px-4 py-2.5 rounded-xl font-black text-[9px] uppercase tracking-[0.1em] transition-all duration-500 active:scale-95 ${appMode === "campaign" ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30 scale-105 z-10" : "text-muted-foreground hover:text-foreground hover:bg-white/5 dark:hover:bg-[#0F2E48]/5"}`}
              >
                Kampány Mód
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1">
          {brandKits.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 px-6 glass-card rounded-[32px] shadow-2xl text-center relative overflow-hidden group">
              {/* Background glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 opacity-50" />
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary/10 blur-[100px] rounded-full group-hover:bg-primary/20 transition-all duration-700" />

              <div className="w-24 h-24 bg-primary/10 rounded-2xl flex items-center justify-center mb-8 relative z-10 shadow-inner">
                <Sparkles className="w-12 h-12 text-primary" />
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-foreground mb-4 tracking-tight relative z-10">
                Készítsd el az első brand profilod!
              </h2>
              <p className="text-muted-foreground max-w-md mb-10 font-medium text-lg leading-relaxed relative z-10">
                A tartalomgenerálás megkezdéséhez szükséged van legalább egy
                brand profilra. Kattints az oldalsó menüben a "Válassz profilt"
                gombra az első profilod létrehozásához.
              </p>
              <div className="flex items-center gap-3 text-primary font-black uppercase tracking-widest text-sm animate-bounce relative z-10">
                <ArrowRight className="w-5 h-5 rotate-180" />
                <span>Kezdd itt az oldalsó menüben</span>
              </div>
            </div>
          ) : appMode === "single" ? (
            <div className="w-full">
              <AnimatePresence mode="wait">
                {!showResults ? (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.4 }}
                    className="max-w-4xl mx-auto"
                  >
                    <GeneratorPanel
                      title="Tervezés"
                      className="w-full"
                      footer={
                        <>
                          {formSteps.length > 1 && (
                            <div className="flex gap-2 mb-4">
                              {currentStep > 0 && (
                                <button
                                  onClick={() =>
                                    setCurrentStep((prev) => prev - 1)
                                  }
                                  className="flex-1 bg-transparent border border-border hover:bg-muted text-foreground font-bold py-3 rounded-xl transition-all active:scale-95"
                                >
                                  Vissza
                                </button>
                              )}
                              {currentStep < formSteps.length - 1 ? (
                                <button
                                  onClick={() =>
                                    setCurrentStep((prev) => prev + 1)
                                  }
                                  disabled={!isStepValid}
                                  className="flex-[2] bg-primary hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed text-primary-foreground font-bold py-3 rounded-xl transition-all shadow-sm shadow-primary/10 active:scale-95"
                                >
                                  Következő
                                </button>
                              ) : null}
                            </div>
                          )}

                          {currentStep === formSteps.length - 1 ? (
                            <div className="space-y-4">
                              {profileData &&
                                profileData.credits < creditCost && (
                                  <div className="bg-destructive/10 text-destructive p-4 rounded-xl border border-destructive/20 text-sm font-medium flex items-start gap-3">
                                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                                    <div>
                                      <p className="font-bold mb-1">
                                        Nincs elég kredited!
                                      </p>
                                      <p className="opacity-90">
                                        A generálás {creditCost} kreditbe kerül,
                                        de neked csak {profileData.credits} van.
                                        Kérlek, válts csomagot vagy töltsd fel
                                        az egyenleged.
                                      </p>
                                    </div>
                                  </div>
                                )}

                              <div className="flex flex-col gap-6">
                                {/* Extra Options (A/B Test & AI Image) */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <button
                                    onClick={() => handleInputChange('abTesting', !formData.abTesting)}
                                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                                      formData.abTesting 
                                        ? "bg-primary/10 border-primary text-primary" 
                                        : "bg-muted/30 border-border/40 text-muted-foreground hover:border-primary/30"
                                    }`}
                                  >
                                    <div className="flex items-center gap-3">
                                      <RefreshCw className={`w-5 h-5 ${formData.abTesting ? "animate-spin-slow" : ""}`} />
                                      <div className="text-left">
                                        <p className="text-xs font-black uppercase tracking-widest leading-none mb-1">A/B Teszt</p>
                                        <p className="text-[10px] font-bold opacity-70">+2 extra variáció</p>
                                      </div>
                                    </div>
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.abTesting ? "border-primary" : "border-muted-foreground/30"}`}>
                                      {formData.abTesting && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                                    </div>
                                  </button>

                                  <button
                                    onClick={() => handleInputChange('imageSource', formData.imageSource === 'ai' ? 'upload' : 'ai')}
                                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                                      formData.imageSource === 'ai'
                                        ? "bg-primary/10 border-primary text-primary"
                                        : "bg-muted/30 border-border/40 text-muted-foreground hover:border-primary/30"
                                    }`}
                                  >
                                    <div className="flex items-center gap-3">
                                      <ImageIcon className="w-5 h-5" />
                                      <div className="text-left">
                                        <p className="text-xs font-black uppercase tracking-widest leading-none mb-1">AI Kép</p>
                                        <p className="text-[10px] font-bold opacity-70">Egyedi látványterv</p>
                                      </div>
                                    </div>
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.imageSource === 'ai' ? "border-primary" : "border-muted-foreground/30"}`}>
                                      {formData.imageSource === 'ai' && <div className="w-2.5 h-2.5 bg-primary rounded-full" />}
                                    </div>
                                  </button>
                                </div>

                                {/* AI Image Tips removed, Credit summary removed from here */}
                                <button
                                  onClick={handleGenerate}
                                  disabled={
                                    isGenerating ||
                                    !isStepValid ||
                                    (profileData &&
                                      profileData.credits < creditCost)
                                  }
                                  className="w-full bg-primary hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground disabled:cursor-not-allowed text-primary-foreground font-black py-5 rounded-2xl transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-3 active:scale-95 group overflow-hidden relative"
                                >
                                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer" />
                                  {isGenerating ? (
                                    <>
                                      <Loader2 className="w-6 h-6 animate-spin" />
                                      <span className="uppercase tracking-widest">Generálás...</span>
                                    </>
                                  ) : (
                                    <>
                                      <Sparkles className="w-6 h-6" />
                                      <span className="uppercase tracking-widest">Tartalom Generálása</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          ) : null}
                        </>
                      }
                    >
                      {/* Panel logic continues... (omitted but preserved in real file) */}

                      {/* Brand Kit Selector */}
                      <div className="p-6 border-b border-border/20">
                        <div className="p-5 rounded-3xl border border-border/60 bg-foreground/[0.03] backdrop-blur-md">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4 overflow-hidden">
                              <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center shrink-0 shadow-inner">
                                <Sparkles className="w-6 h-6 text-primary" />
                              </div>
                              <div className="overflow-hidden">
                                <h3 className="text-[11px] font-black uppercase tracking-widest text-foreground leading-none mb-2">
                                  Brand profil
                                </h3>
                                <p className="text-[10px] text-muted-foreground font-bold leading-none truncate opacity-80">
                                  {activeBrandKit?.name || "Válassz profilt"}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => setIsBrandSelectorOpen(true)}
                              className="flex items-center gap-2 px-5 py-2.5 bg-background border border-border/80 rounded-xl text-[11px] font-black uppercase tracking-widest text-foreground hover:border-primary hover:text-primary transition-all shadow-sm whitespace-nowrap"
                            >
                              <span>Módosítás</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Platform Selector */}
                      <div className="p-6 border-b border-border/20">
                        <label className="glass-label">
                          Platform kiválasztása
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {PLATFORM_CONFIGS.map((p) => {
                            const Icon =
                              p.id === "facebook"
                                ? Facebook
                                : p.id === "instagram"
                                  ? Instagram
                                  : p.id === "linkedin"
                                    ? Linkedin
                                    : Globe;
                            const isActive = activePlatform === p.id;
                            const isConnected =
                              activeBrandKit?.[
                                `${p.id === "instagram" ? "ig" : p.id === "linkedin" ? "li" : p.id === "facebook" ? "fb" : "wp"}Connected` as keyof BrandKit
                              ];
                            return (
                              <div key={p.id} className="flex flex-col gap-1">
                                <button
                                  onClick={() => {
                                    if (!isConnected) {
                                      toast.error(
                                        `A ${p.label} fiók nincs összekapcsolva. Kérlek kapcsold össze a profilodban.`,
                                      );
                                      return;
                                    }
                                    setActivePlatform(p.id);
                                  }}
                                  className={`glass-selection-btn ${isActive ? 'active' : ''} ${!isConnected ? 'disabled' : ''}`}
                                >
                                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-1 shadow-inner transition-all duration-500 ${
                                    isActive 
                                      ? "bg-white/20 text-white" 
                                      : "bg-[#0F2E48]/5 dark:bg-white/5 text-muted-foreground"
                                  }`}>
                                    <Icon className="w-7 h-7" />
                                  </div>
                                  <span className="text-[11px] font-black uppercase tracking-wider">
                                    {p.label}
                                  </span>
                                </button>
                                {connectedPlatforms[p.id] && (
                                  <span className="text-[9px] opacity-90 font-black uppercase text-center py-1 mt-1 flex items-center justify-center gap-1.5 text-foreground">
                                    <CheckCircle className="w-2.5 h-2.5 text-primary" />{" "}
                                    Összekötve
                                  </span>
                                )}
                                {!connectedPlatforms[p.id] && (
                                  <span className="text-[9px] opacity-40 font-black uppercase text-center py-1 mt-1 flex items-center justify-center gap-1.5 text-foreground">
                                    <X className="w-2.5 h-2.5" /> Nincs összekötve
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {!hasConnectedPlatforms ? (
                        <div className="p-12 text-center flex flex-col items-center justify-center flex-1">
                          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                            <AlertCircle className="w-8 h-8 text-primary" />
                          </div>
                          <h3 className="text-xl font-black mb-2">
                            Nincs összekapcsolt fiók
                          </h3>
                          <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
                            A tartalomgeneráláshoz először össze kell kapcsolnod
                            legalább egy platformot a brand profiloddal.
                          </p>
                          <Link
                            to="/brand-profiles"
                            className="px-4 py-2 rounded-lg font-bold hover:bg-primary/90 transition-colors shadow-sm shadow-primary/20"
                          >
                            Brand profil beállítások
                          </Link>
                        </div>
                      ) : (
                        <>
                          {/* Post Type Selector */}
                          <div className="p-6 border-b border-border/20">
                            <div className="flex items-center justify-between mb-4">
                              <label className="glass-label !mb-0">
                                Tartalom típusa
                              </label>
                              <button
                                onClick={handleMagicFill}
                                className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95 group shadow-sm"
                                title="AI Varázstöltés - Automatikus kitöltés"
                              >
                                <Wand2 className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" />
                                <span>Magic Fill</span>
                              </button>
                            </div>
                            <div className="relative">
                              <Select
                                value={activePostType.id}
                                onValueChange={(val) => {
                                  const type = PLATFORM_CONFIGS.find(
                                    (p) => p.id === activePlatform,
                                  )?.postTypes.find((t) => t.id === val);
                                  if (type) {
                                    setActivePostType(type);
                                    setCurrentStep(0);
                                  }
                                }}
                              >
                                <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl">
                                  <SelectValue placeholder="Válassz..." />
                                </SelectTrigger>
                                <SelectContent>
                                  {PLATFORM_CONFIGS.find(
                                    (p) => p.id === activePlatform,
                                  )?.postTypes.map((t) => (
                                    <SelectItem key={t.id} value={t.id}>
                                      {t.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            {activePostType.tip && (
                              <motion.div
                                initial={{ opacity: 0, y: -5 }}
                                animate={{ opacity: 1, y: 0 }}
                                key={activePostType.id}
                                className="mt-3 text-xs text-muted-foreground leading-relaxed flex items-start gap-2 bg-muted/30 p-3 rounded-lg border border-border/10"
                              >
                                <div className="p-1 rounded-full bg-primary/10 shrink-0">
                                  <Info className="w-3 h-3 text-primary" />
                                </div>
                                <span>
                                  <strong className="text-foreground/80 block mb-0.5">Szakértői tipp:</strong>
                                  {activePostType.tip}
                                </span>
                              </motion.div>
                            )}
                          </div>

                          {/* Dynamic Form */}
                          <div className="flex-1 p-6 space-y-6">
                            {/* Source Selection Toggle */}
                            <div className="space-y-4 mb-4">
                              <label className="glass-label">
                                Kiindulási alap
                              </label>
                              <div className="glass-toggle-group">
                                <button
                                  onClick={() => setGenerationSource("topic")}
                                  className={`glass-toggle-btn ${generationSource === "topic" ? "active" : ""}`}
                                >
                                  Téma megadása
                                </button>
                                <button
                                  onClick={() => setGenerationSource("file")}
                                  className={`glass-toggle-btn ${generationSource === "file" ? "active" : ""}`}
                                >
                                  Fájl feltöltése
                                </button>
                              </div>
                            </div>

                            {/* IMAGE SETTINGS TIP (New requirement 1) */}
                            <div className="bg-primary/5 p-4 rounded-xl border border-primary/10">
                              <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Képbeállítási tipp</p>
                              <p className="text-xs text-muted-foreground leading-relaxed">
                                {activePlatform === 'instagram' 
                                  ? 'Az Instagram vizuális platform. Válassz AI generálást, ha profi, egyedi látványvilágot szeretnél a márkádhoz.'
                                  : activePlatform === 'linkedin'
                                  ? 'LinkedInen a szakmai, letisztult képek működnek. Az AI segítségével irodai vagy szakmai kontextust is generálhatsz.'
                                  : 'A jó kép megállítja a görgetést. Használj kontrasztos, figyelemfelkeltő vizualitást!'}
                              </p>
                            </div>

                            {/* File Upload Section */}
                            <AnimatePresence mode="wait">
                              {generationSource === "file" && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="space-y-4 overflow-hidden"
                                >
                                  <div className="space-y-2">
                                    <label className="glass-label flex justify-between items-center">
                                      <span>Kiindulási fájl (Kép, PDF, stb.)</span>
                                      <span className="text-destructive text-[10px] uppercase font-bold">
                                        Kötelező
                                      </span>
                                    </label>
                                    <p className="text-[10px] opacity-60 -mt-1 mb-2">
                                      Tölts fel egy fájlt, vagy illessz be egy képet
                                      a vágólapról, amiből a posztot generáljuk.
                                    </p>

                                    <div
                                      className="relative border-2 border-dashed border-foreground/10 rounded-2xl p-8 text-center bg-[#0F2E48]/5 dark:bg-white/5 hover:bg-[#0F2E48]/10 dark:hover:bg-white/10 transition-all focus:outline-none focus:ring-2 focus:ring-primary/50"
                                      onPaste={handlePaste}
                                      tabIndex={0}
                                    >
                                      <input
                                        type="file"
                                        accept="image/*,application/pdf"
                                        onChange={handleFileUpload}
                                        multiple
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                      />
                                      <div className="flex flex-col items-center gap-3">
                                        <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-1">
                                          <Upload className="w-6 h-6 text-primary" />
                                        </div>
                                        <p className="text-sm font-black uppercase tracking-wider text-foreground">
                                          Kattints ide, vagy húzd ide a fájlt
                                        </p>
                                        <p className="text-[10px] text-muted-foreground font-medium max-w-xs mx-auto">
                                          Támogatott formátumok: Kép (JPG, PNG),
                                          PDF. Vagy illeszd be a vágólapról
                                          (Ctrl+V).
                                        </p>
                                      </div>
                                    </div>

                                    {uploadedFiles.length > 0 && (
                                      <div className="flex flex-col gap-4 mt-4">
                                        <div className="flex flex-wrap gap-2">
                                          {uploadedFiles.map((file, idx) => (
                                            <div
                                              key={idx}
                                              className="flex items-center gap-2 bg-[#0F2E48]/20 px-3 py-1.5 rounded-lg text-xs font-medium"
                                            >
                                              <span className="truncate max-w-[150px]">
                                                {file.name}
                                              </span>
                                              <button
                                                onClick={() =>
                                                  setUploadedFiles((prev) =>
                                                    prev.filter(
                                                      (_, i) => i !== idx,
                                                    ),
                                                  )
                                                }
                                                className="text-destructive hover:text-destructive/80"
                                              >
                                                <X className="w-3 h-3" />
                                              </button>
                                            </div>
                                          ))}
                                        </div>

                                        <button
                                          onClick={handleAnalyzeFiles}
                                          disabled={isAnalyzingFiles}
                                          className="w-full py-3 bg-primary/20 hover:bg-primary/30 text-primary font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                                        >
                                          {isAnalyzingFiles ? (
                                            <>
                                              <Loader2 className="w-4 h-4 animate-spin" />
                                              Elemzés folyamatban...
                                            </>
                                          ) : (
                                            <>
                                              <Sparkles className="w-4 h-4" />
                                              AI Elemzés
                                            </>
                                          )}
                                        </button>

                                        {fileAnalysis && (
                                          <div className="mt-4">
                                            <label className="glass-label flex justify-between items-center mb-0">
                                              <span>Fájl tartalma (Szerkeszthető)</span>
                                              <span className="text-[10px] uppercase font-black opacity-90">
                                                Ebből készül a poszt
                                              </span>
                                            </label>
                                            <InteractiveHelp fieldId="file_content" label="Fájl tartalma" explicitHelp="Ez a fájl elearning tartalmának kibontott szövege, amit a rendszer betáplál majd az AI-nak. Szabadon beleírhatsz vagy törölhetsz belőle!" />
                                            <textarea
                                              rows={6}
                                              value={fileAnalysis}
                                              onChange={(e) =>
                                                setFileAnalysis(e.target.value)
                                              }
                                              className="w-full glass-input resize-y"
                                            />
                                          </div>
                                        )}
                                      </div>
                                    )}

                                    {uploadedFiles.length > 0 && (
                                      <div className="mt-4">
                                        <label className="glass-label mb-0">
                                          Mit szeretnél kezdeni a fájllal?
                                        </label>
                                        <InteractiveHelp fieldId="file_instruction" label="Mit szeretnél kezdeni a fájllal?" explicitHelp="Írd le pontosan, mit vegyen figyelembe a fájlból az AI! Pl. 'A 3. oldalon lévő statisztikákból írj egy ütős posztot'." />
                                        <textarea
                                          placeholder="Pl. Foglald össze a lényeget, emeld ki a legfontosabb adatokat..."
                                          rows={2}
                                          value={formData.file_instruction || ""}
                                          onChange={(e) =>
                                            handleInputChange(
                                              "file_instruction",
                                              e.target.value,
                                            )
                                          }
                                          className="w-full glass-input resize-none"
                                        />
                                      </div>
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {/* Always show formSteps if they exist */}
                            {formSteps.length > 0 && (
                              <div className="space-y-6">
                                {formSteps.length > 1 && (
                                  <div className="flex gap-2 mb-6">
                                    {formSteps.map((step, idx) => (
                                      <div
                                        key={idx}
                                        className={`h-1.5 flex-1 rounded-full transition-all ${
                                          idx <= currentStep
                                            ? "bg-white"
                                            : "bg-[#0F2E48]/10"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                )}

                                <AnimatePresence mode="wait">
                                  <motion.div
                                    key={`${activePlatform}-${activePostType.id}-${currentStep}`}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10 }}
                                    className="space-y-6"
                                  >
                                    {formSteps[currentStep].fields.map((field) => {
                                      if (!field) return null;
                                      if (field.condition && !field.condition(formData)) return null;
                                      
                                      return (
                                        <div key={field.id} className="space-y-0.5">
                                          <label className="glass-label flex justify-between items-center mb-0">
                                            <span>{field.label}</span>
                                            {field.required && (
                                              <span className="text-destructive text-[10px] uppercase font-bold">
                                                Kötelező
                                              </span>
                                            )}
                                          </label>
                                          <InteractiveHelp fieldId={field.id} label={field.label} explicitHelp={field.help} />

                                          {(field.type === "text" || field.type === "url") && (
                                            <input
                                              type={field.type === "url" ? "url" : "text"}
                                              placeholder={field.placeholder}
                                              value={formData[field.id] || ""}
                                              onChange={(e) => handleInputChange(field.id, e.target.value)}
                                              className="w-full glass-input"
                                            />
                                          )}

                                          {field.type === "textarea" && (
                                            <div className="relative">
                                              <textarea
                                                placeholder={field.placeholder}
                                                rows={3}
                                                value={formData[field.id] || ""}
                                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                className="w-full glass-input resize-none py-4"
                                              />
                                              {field.id === "wordpress_tags" && (
                                                <button
                                                  onEditClick={async () => {
                                                    setIsGenerating(true);
                                                    setGenerationStep("Kulcsszavak generálása...");
                                                    try {
                                                      const normalized = normalizeFormData(formData, activeBrandKit);
                                                      const prompt = `Kérlek javasolj 5-10 releváns WordPress címkét (tag-et) az alábbi adatok alapján. Csak a címkéket add vissza, vesszővel elválasztva.
Téma: ${normalized.topic}
Célközönség: ${normalized.targetAudience}
Kutatói adatok: ${normalized.sourceText}`;
                                                      const tags = await generateAIText(prompt);
                                                      if (tags) {
                                                        handleInputChange(field.id, tags.replace(/\n/g, "").trim());
                                                      }
                                                    } catch (e) {
                                                      console.error("Failed to generate tags", e);
                                                    } finally {
                                                      setIsGenerating(false);
                                                      setGenerationStep(null);
                                                    }
                                                  }}
                                                  disabled={isGenerating}
                                                  className="absolute bottom-4 right-4 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-xs font-bold rounded-lg transition-colors flex items-center gap-2"
                                                >
                                                  <Sparkles className="w-3 h-3" />
                                                  AI Javaslat
                                                </button>
                                              )}
                                            </div>
                                          )}

                                          {field.type === "select" && (
                                            <div className="relative">
                                              <Select
                                                value={formData[field.id] || ""}
                                                onValueChange={(val) => handleInputChange(field.id, val)}
                                              >
                                                <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl">
                                                  <SelectValue placeholder="Válassz..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  {field.options?.map((opt) => (
                                                    <SelectItem key={opt.value} value={opt.value}>
                                                      {opt.label}
                                                    </SelectItem>
                                                  ))}
                                                </SelectContent>
                                              </Select>
                                              
                                              {field.id === "imageSource" && formData[field.id] === "upload" && (
                                                <p className="text-[10px] text-muted-foreground mt-2 bg-[#0F2E48]/5 dark:bg-white/5 p-2 rounded-lg border border-[#0F2E48]/10 dark:border-white/10">
                                                  💡 <b>Megjegyzés:</b> Az AI most <b>NEM</b> fog képet generálni. A saját képedet a generálás után a posztszerkesztőben töltheted majd fel. Ha AI képet is szeretnél poszthoz, válaszd az "AI kép generálása" opciót.
                                                </p>
                                              )}
                                            </div>
                                          )}

                                          {field.type === "multiselect" && (
                                            <div className="flex flex-wrap gap-2">
                                              {field.options?.map((opt) => {
                                                const isSelected = (formData[field.id] || []).includes(opt.value);
                                                return (
                                                  <button
                                                    key={opt.value}
                                                    onClick={() => {
                                                      const current = formData[field.id] || [];
                                                      if (isSelected) {
                                                        handleInputChange(field.id, current.filter((v: any) => v !== opt.value));
                                                      } else {
                                                        handleInputChange(field.id, [...current, opt.value]);
                                                      }
                                                    }}
                                                    className={`glass-pill ${isSelected ? 'active' : ''}`}
                                                  >
                                                    {opt.label}
                                                  </button>
                                                );
                                              })}
                                            </div>
                                          )}

                                          {(field.type === "checkbox" || field.type === "boolean") && (
                                            <button
                                              onClick={() => handleInputChange(field.id, !formData[field.id])}
                                              className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all active:scale-95 w-full ${
                                                formData[field.id]
                                                  ? "bg-white/20 border-white/30 text-inherit"
                                                  : "bg-[#0F2E48]/10 border-transparent opacity-70"
                                              }`}
                                            >
                                              <div className={`w-4 h-4 rounded-md flex items-center justify-center border ${
                                                formData[field.id] ? "bg-white border-white" : "border-white/20"
                                              }`}>
                                                {formData[field.id] && <CheckCircle className="w-3 h-3 text-primary" />}
                                              </div>
                                              <span className="text-sm font-bold">Igen</span>
                                            </button>
                                          )}
                                        </div>
                                      );
                                    })}

                                    {/* Cover Image Section and Global Settings */}
                                    {currentStep === formSteps.length - 1 && (
                                      <div className="space-y-4 pt-4 border-t border-border">
                                        {!activePostType.fields.some(f => f.id === "imageSource") && (
                                          <>
                                            <label className="glass-label">Borítókép beállítások</label>
                                            
                                            {activePlatform === "instagram" && activePostType.id === "ig_carousel" && (
                                              <div className="flex gap-2 p-1 bg-muted rounded-full mb-4">
                                                <button
                                                  onClick={() => handleInputChange("carouselImageType", "same")}
                                                  className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-full transition-all ${formData.carouselImageType !== "different" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
                                                >
                                                  Ugyanaz mindenhol
                                                </button>
                                                <button
                                                  onClick={() => handleInputChange("carouselImageType", "different")}
                                                  className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-full transition-all ${formData.carouselImageType === "different" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
                                                >
                                                  Különböző képek
                                                </button>
                                              </div>
                                            )}

                                            <div className="flex gap-2 p-1 bg-muted rounded-full">
                                              <button
                                                onClick={() => handleInputChange("hasImage", false)}
                                                className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-full transition-all ${!formData.hasImage ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
                                              >
                                                Nincs kép
                                              </button>
                                              <button
                                                onClick={() => {
                                                  handleInputChange("hasImage", true);
                                                  handleInputChange("imageSource", "ai");
                                                }}
                                                className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-full transition-all ${formData.hasImage ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
                                              >
                                                Kép hozzáadása
                                              </button>
                                            </div>

                                            {formData.hasImage && (
                                              <div className="space-y-4 animate-in fade-in slide-in-from-top-2 pt-2">
                                                <div className="flex gap-2 p-1 bg-muted rounded-full overflow-x-auto no-scrollbar">
                                                  {["library", "upload", "ai"].map((src) => (
                                                    <button
                                                      key={src}
                                                      onClick={() => handleInputChange("imageSource", src)}
                                                      className={`flex-1 min-w-[80px] py-2 text-[10px] font-bold uppercase rounded-full transition-all ${formData.imageSource === src ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
                                                    >
                                                      {src === "library" ? "Médiatár" : src === "upload" ? "Feltöltés" : "AI Generálás"}
                                                    </button>
                                                  ))}
                                                </div>

                                                {formData.imageSource === "ai" ? (
                                                  <textarea
                                                    placeholder={activePlatform === "instagram" && activePostType.id === "ig_carousel" && formData.carouselImageType === "different" ? "Írd le a képeket vesszővel elválasztva..." : "Milyen képet generáljunk?"}
                                                    value={formData.imagePrompt || ""}
                                                    onChange={(e) => handleInputChange("imagePrompt", e.target.value)}
                                                    className="w-full h-24 resize-none text-sm glass-input"
                                                  />
                                                ) : formData.imageSource === "library" ? (
                                                  <div className="space-y-4">
                                                    <button 
                                                      onClick={() => setIsMediaSelectorOpen(true)}
                                                      className="w-full flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed border-border rounded-2xl hover:border-primary/40 hover:bg-primary/5 transition-all group"
                                                    >
                                                      <ImageIcon className="w-8 h-8 text-muted-foreground/40 group-hover:text-primary" />
                                                      <span className="text-xs font-bold text-muted-foreground group-hover:text-primary">Médiatárból</span>
                                                    </button>
                                                  </div>
                                                ) : (
                                                  <div className="space-y-4">
                                                    <div className="relative">
                                                      <input type="file" onChange={handleImageUpload} accept="image/*" multiple className="hidden" id="image-upload" />
                                                      <label htmlFor="image-upload" className="flex flex-col items-center justify-center gap-2 p-8 border-2 border-dashed border-border rounded-2xl hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer group">
                                                        <Upload className="w-8 h-8 text-muted-foreground/40 group-hover:text-primary" />
                                                        <span className="text-xs font-bold text-muted-foreground group-hover:text-primary">Feltöltés</span>
                                                      </label>
                                                    </div>
                                                  </div>
                                                )}

                                                {generatedImages[activePlatform]?.length > 0 && (
                                                  <div className="grid grid-cols-4 gap-2">
                                                    {generatedImages[activePlatform].map((url, idx) => (
                                                      <div key={idx} className="relative aspect-square rounded-lg overflow-hidden group">
                                                        <img src={url} className="w-full h-full object-cover" />
                                                        <button onClick={() => setGeneratedImages(prev => ({ ...prev, [activePlatform]: prev[activePlatform].filter((_, i) => i !== idx) }))} className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                                                          <X className="w-3 h-3" />
                                                        </button>
                                                      </div>
                                                    ))}
                                                  </div>
                                                )}
                                              </div>
                                            )}
                                          </>
                                        )}

                                        <div className="pt-4 border-t border-border">
                                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2 block">
                                            A/B Tesztelés
                                          </label>
                                          <div className="flex gap-2 p-1 bg-muted rounded-full">
                                            <button
                                              onClick={() => handleInputChange("abTesting", false)}
                                              className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-full transition-all ${!formData.abTesting ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
                                            >
                                              1 Variáció
                                            </button>
                                            <button
                                              onClick={() => handleInputChange("abTesting", true)}
                                              className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-full transition-all ${formData.abTesting ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
                                            >
                                              3 Variáció (A/B Teszt)
                                            </button>
                                          </div>
                                        </div>

                                        <div className="pt-4 border-t border-border">
                                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2 block">
                                            Hashtag & SEO Optimalizálás
                                          </label>
                                          <div className="flex gap-2 p-1 bg-muted rounded-full">
                                            <button
                                              onClick={() => handleInputChange("seoOptimization", false)}
                                              className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-full transition-all ${!formData.seoOptimization ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
                                            >
                                              Kikapcsolva
                                            </button>
                                            <button
                                              onClick={() => handleInputChange("seoOptimization", true)}
                                              className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-full transition-all ${formData.seoOptimization ? "bg-background shadow-sm text-foreground" : "text-muted-foreground"}`}
                                            >
                                              Bekapcsolva (+1 kredit)
                                            </button>
                                          </div>
                                        </div>

                                        <div className="pt-4 mt-4 border-t border-border space-y-4">
                                          <div className="p-5 rounded-3xl bg-primary/5 border border-primary/10 shadow-sm">
                                            <div className="flex items-center justify-between mb-4 pb-4 border-b border-primary/10">
                                              <div className="flex flex-col">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Várható költség</span>
                                                <span className="text-[9px] text-muted-foreground/60 font-medium lowercase">Részletezve az alábbiak szerint</span>
                                              </div>
                                              <div className="flex items-center gap-2">
                                                <Sparkles className="w-4 h-4 text-primary animate-pulse" />
                                                <span className="text-2xl font-black text-primary">{creditCostResult.total_cost}</span>
                                                <span className="text-[10px] font-black text-primary uppercase">kredit</span>
                                              </div>
                                            </div>
                                            <div className="space-y-2.5">
                                              {creditCostResult.breakdown.map((b_item, idx) => (
                                                <div key={idx} className="flex justify-between items-center text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                                  <div className="flex items-center gap-2">
                                                    <div className="w-1 h-1 bg-primary/40 rounded-full" />
                                                    <span>{b_item.item}</span>
                                                  </div>
                                                  <span className={b_item.credits > 0 ? "text-primary bg-primary/10 px-1.5 py-0.5 rounded" : "bg-muted px-1.5 py-0.5 rounded"}>
                                                    {b_item.credits > 0 ? `+${b_item.credits}` : b_item.credits} KR
                                                  </span>
                                                </div>
                                              ))}
                                            </div>
                                            {profileData && profileData.credits < creditCostResult.total_cost && (
                                              <div className="mt-4 p-3 rounded-xl bg-destructive/10 border border-destructive/20 flex items-center gap-3">
                                                <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0" />
                                                <span className="text-[10px] font-black text-destructive uppercase tracking-widest leading-tight">Nincs elegendő kredited! ({profileData.credits} van)</span>
                                              </div>
                                            )}
                                          </div>
                                        </div>

                                      </div>
                                    )}
                                  </motion.div>
                                </AnimatePresence>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </GeneratorPanel>
                  </motion.div>
                ) : (
                  <motion.div
                    key="results"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                    className="w-full max-w-5xl mx-auto"
                  >
                    {!generatedContents[activePlatform] &&
                    !generatedImages[activePlatform] &&
                    !isGenerating ? (
                      <div className="min-h-[400px] flex flex-col items-center justify-center text-center p-8 bg-card/50 border-2 border-dashed border-border rounded-[24px] backdrop-blur-sm ">
                        <div className="w-16 h-16 bg-primary/5 rounded-[20px] flex items-center justify-center mb-6 ">
                          <Sparkles className="w-8 h-8 text-primary/30" />
                        </div>
                        <h2 className="text-2xl font-black text-foreground mb-3 tracking-tight">
                          Készen állsz az alkotáshoz?
                        </h2>
                        <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed font-medium">
                          Válassz platformot és töltsd ki a bal oldali űrlapot a
                          tartalom generálásához.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="bg-card border border-border rounded-[24px] shadow-[0_32px_64px_-12px_rgba(0,0,0,0.2)] overflow-hidden border-white/10">
                          <div className="p-6 border-b border-border bg-muted/30 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                               <button
                                onClick={() => {
                                  if (showResults && !currentDraftId && !window.confirm("A generált poszt mentése még folyamatban van vagy sikertelen volt. Biztosan elhagyod az előnézetet?")) {
                                    return;
                                  }
                                  setShowResults(false);
                                }}
                                className="p-2 mr-2 hover:bg-accent rounded-full text-muted-foreground transition-all active:scale-90"
                                title="Vissza a tervezéshez"
                              >
                                <ArrowLeft className="w-6 h-6" />
                              </button>
                              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center shadow-inner">
                                {(() => {
                                  const Icon =
                                    activePlatform === "facebook"
                                      ? Facebook
                                      : activePlatform === "instagram"
                                        ? Instagram
                                        : activePlatform === "linkedin"
                                          ? Linkedin
                                          : Globe;
                                  return (
                                    <Icon className="w-7 h-7 text-primary" />
                                  );
                                })()}
                              </div>
                              <div>
                                <h2 className="text-3xl font-black text-foreground tracking-tight">
                                  {
                                    PLATFORM_CONFIGS.find(
                                      (p) => p.id === activePlatform,
                                    )?.label
                                  }
                                </h2>
                                <div className="flex items-center gap-2">
                                  <p className="text-sm text-muted-foreground font-semibold tracking-wide uppercase">
                                    Generált tartalom előnézete
                                  </p>
                                  {generatedCreditCosts[activePlatform] && (
                                    <span className="text-[10px] font-black text-amber-600 uppercase bg-amber-500/10 px-2 py-1 rounded-lg tracking-widest">
                                      {generatedCreditCosts[activePlatform]}{" "}
                                      kredit
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex bg-muted/40 p-1 rounded-2xl mr-2 shadow-inner border border-border/10">
                                <button
                                  onClick={() => setResultTab("content")}
                                  className={`flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] uppercase tracking-widest font-black transition-all ${
                                    resultTab === "content"
                                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105"
                                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                  }`}
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                  <span>Tartalom</span>
                                </button>
                                <button
                                  onClick={() => setResultTab("research")}
                                  className={`flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] uppercase tracking-widest font-black transition-all ${
                                    resultTab === "research"
                                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-105"
                                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                  }`}
                                >
                                  <Search className="w-3.5 h-3.5" />
                                  <span>Kutatás</span>
                                </button>
                              </div>

                              <div className="h-8 w-[1px] bg-border mx-2" />

                              <div className="flex items-center gap-1">
                                <button
                                  onClick={copyToClipboard}
                                  className="p-3 hover:bg-primary/10 rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95 group relative"
                                  title="Másolás"
                                >
                                  <Copy className="w-5 h-5" />
                                  <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-border">Másolás</span>
                                </button>
                                <button
                                  onClick={() => {
                                    const currentVM = (generatedViewModels[activePlatform] || [])[selectedVariationIndex[activePlatform] || 0];
                                    setEditingHistoryItem({
                                      id: 'temp',
                                      platform: activePlatform,
                                      type: activePostType.label,
                                      content: currentVM?.renderedHtml || generatedContents[activePlatform]?.html || "",
                                      markdown: currentVM?.markdownContent || generatedContents[activePlatform]?.markdown || "",
                                      title: currentVM?.title || generatedTitles[activePlatform] || "",
                                      slides: generatedSlides[activePlatform],
                                      createdAt: new Date().toISOString(),
                                      status: 'draft'
                                    } as any);
                                    setEditHistoryContent(currentVM?.markdownContent || generatedContents[activePlatform]?.markdown || "");
                                    setEditHistorySlides(generatedSlides[activePlatform] || []);
                                    setIsEditModalOpen(true);
                                  }}
                                  className="p-3 hover:bg-primary/10 rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95 group relative"
                                  title="Szerkesztés"
                                >
                                  <Edit3 className="w-5 h-5" />
                                  <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-border">Szerkesztés</span>
                                </button>
                                <button
                                  onClick={() => openBugDiagnosisChat()}
                                  className="flex items-center gap-2 p-3 hover:bg-primary/10 rounded-xl text-muted-foreground hover:text-primary transition-all active:scale-95 group relative"
                                  title="AI Probléma Elemzés - Technikai diagnózis és hibajelentés, ha valami nem stimmel a poszttal"
                                >
                                  <Sparkles className="w-5 h-5" />
                                  <span className="text-[11px] font-black uppercase tracking-widest hidden xl:block">Elemzés</span>
                                  <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-[10px] px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-all scale-95 group-hover:scale-100 whitespace-nowrap pointer-events-none border border-border/10 shadow-xl z-50">AI Probléma Elemzés</span>
                                </button>
                              </div>

                              <button
                                onClick={handleAccept}
                                className="bg-primary hover:bg-primary/90 text-primary-foreground font-black uppercase tracking-widest text-[11px] px-8 py-3.5 rounded-2xl shadow-lg shadow-primary/30 transition-all flex items-center gap-2 active:scale-105 group ml-2"
                              >
                                <CheckCircle className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                <span>Elfogadás</span>
                              </button>
                            </div>
                          </div>

                          <div className="p-6">
                              {resultTab === "content" ? (
                                <>
                                  {generatedVariations[activePlatform] &&
                                    generatedVariations[activePlatform].length >
                                      1 && (
                                      <div className="mb-6 bg-muted/30 p-4 rounded-2xl border border-border">
                                        <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                                          <Sparkles className="w-4 h-4 text-primary" />
                                          Válaszd ki a legjobb variációt
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                          {generatedVariations[activePlatform].map(
                                            (variation, idx) => {
                                              const match =
                                                variation.match(
                                                  /<h3[^>]*>(.*?)<\/h3>/i,
                                                );
                                              const label = match
                                                ? match[1].replace(
                                                    /^\d+\.\s*Variáció:\s*/i,
                                                    "",
                                                  )
                                                : `${idx + 1}. Variáció`;
                                              const isSelected =
                                                selectedVariationIndex[
                                                  activePlatform
                                                ] === idx;

                                              return (
                                                <button
                                                  key={idx}
                                                  onClick={() => {
                                                    setSelectedVariationIndex(
                                                      (prev) => ({
                                                        ...prev,
                                                        [activePlatform]: idx,
                                                      }),
                                                    );
                                                    setGeneratedContents((prev) => ({
                                                      ...prev,
                                                      [activePlatform]: variation,
                                                    }));
                                                    updateCurrentDraft(variation);
                                                  }}
                                                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                                                    isSelected
                                                      ? "bg-primary text-primary-foreground shadow-sm"
                                                      : "bg-background border border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                                                  }`}
                                                >
                                                  {label}
                                                </button>
                                              );
                                            },
                                          )}
                                        </div>
                                      </div>
                                    )}

                                  {activePlatform === "wordpress" ? (
                                    <div className="prose prose-lg max-w-none dark:prose-invert">
                                      <h1 className="text-4xl font-black mb-10 tracking-tight leading-tight">
                                        {generatedTitles.wordpress}
                                      </h1>
                                      {generatedImages.wordpress && generatedImages.wordpress[0] && (
                                        <div className="mb-10 rounded-2xl overflow-hidden shadow-2xl">
                                          <img 
                                            src={generatedImages.wordpress[0]} 
                                            alt={generatedTitles.wordpress} 
                                            className="w-full aspect-[16/9] object-cover"
                                            referrerPolicy="no-referrer"
                                          />
                                        </div>
                                      )}
                                      <div
                                        dangerouslySetInnerHTML={{
                                          __html: DOMPurify.sanitize(
                                            generatedContents.wordpress || "",
                                          ),
                                        }}
                                      />
                                    </div>
                                  ) : (
                                    <PlatformPreviews
                                      viewModel={
                                        (generatedViewModels[activePlatform] || [])[
                                          selectedVariationIndex[activePlatform] || 0
                                        ] || prepareContentForPreview({ 
                                          content: generatedContents[activePlatform]?.markdown || "", 
                                          title: generatedTitles[activePlatform] || "",
                                          caption: "",
                                          hashtags: [],
                                          slides: (generatedSlides[activePlatform] || []).map(s => ({
                                            title: s.title || "",
                                            text: s.text || "",
                                            image: s.image || ""
                                          }))
                                        })
                                      }
                                      platform={activePlatform}
                                      postType={activePostType}
                                      images={generatedImages[activePlatform] || []}
                                      image={
                                        (generatedImages[activePlatform] && generatedImages[activePlatform][0]) ||
                                        null
                                      }
                                      onEditClick={() => {
                                        const currentVM = (generatedViewModels[activePlatform] || [])[selectedVariationIndex[activePlatform] || 0];
                                        setEditingHistoryItem({
                                          id: 'temp',
                                          platform: activePlatform,
                                          type: activePostType.label,
                                          content: currentVM?.renderedHtml || generatedContents[activePlatform]?.html || "",
                                          markdown: currentVM?.markdownContent || generatedContents[activePlatform]?.markdown || "",
                                          title: currentVM?.title || generatedTitles[activePlatform] || "",
                                          slides: generatedSlides[activePlatform],
                                          createdAt: new Date().toISOString(),
                                          status: 'draft'
                                        } as any);
                                        setEditHistoryContent(currentVM?.markdownContent || generatedContents[activePlatform]?.markdown || "");
                                        setEditHistorySlides(generatedSlides[activePlatform] || []);
                                        setIsEditModalOpen(true);
                                      }}
                                      onSlideImageRegenerate={handleSlideImageRegenerate}
                                      onSlidePromptChange={handleSlidePromptChange}
                                      onSlideTextRegenerate={handleSlideTextRegenerate}
                                      isGenerating={isGenerating}
                                      profileCredits={profileData?.credits}
                                      formData={formData}
                                      normalizedData={normalizedFormData}
                                    />
                                  )}
                                </>
                              ) : (
                                <div className="space-y-8 animate-in fade-in slide-in-from-top-4 duration-500">
                                  {researchData[activePlatform] && (
                                    <div className="bg-background/50 rounded-2xl p-8 border border-border shadow-inner">
                                      <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2 bg-primary/10 rounded-xl">
                                          <Search className="w-5 h-5 text-primary" />
                                        </div>
                                        <h3 className="text-xl font-black text-foreground tracking-tight">Kutatási eredmények</h3>
                                      </div>
                                      <div
                                        className="text-sm text-foreground leading-relaxed prose prose-sm max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-strong:text-foreground prose-li:text-muted-foreground"
                                        dangerouslySetInnerHTML={{
                                          __html: DOMPurify.sanitize(
                                            researchData[activePlatform],
                                          ),
                                        }}
                                      />
                                    </div>
                                  )}
                                  {researchSources[activePlatform]?.length > 0 && (
                                    <div className="bg-background/50 rounded-2xl p-6 border border-border shadow-inner">
                                      <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2 bg-primary/10 rounded-xl">
                                          <Globe className="w-5 h-5 text-primary" />
                                        </div>
                                        <h3 className="text-xl font-black text-foreground tracking-tight">Felhasznált források</h3>
                                      </div>
                                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {researchSources[activePlatform].map(
                                          (source, idx) => (
                                            <li
                                              key={idx}
                                              className="flex items-start gap-3 p-3 bg-muted/30 rounded-xl border border-border/50 hover:border-primary/30 transition-all group"
                                            >
                                              <Globe className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                                              <a
                                                href={source}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs text-muted-foreground hover:text-primary transition-colors break-all font-medium leading-relaxed"
                                              >
                                                {source}
                                              </a>
                                            </li>
                                          ),
                                        )}
                                      </ul>
                                    </div>
                                  )}
                                  {!(researchData[activePlatform] || researchSources[activePlatform]?.length > 0) && (
                                    <div className="flex flex-col items-center justify-center py-20 text-center">
                                      <div className="w-20 h-20 bg-muted/50 rounded-full flex items-center justify-center mb-6">
                                        <Search className="w-10 h-10 text-muted-foreground/30" />
                                      </div>
                                      <h4 className="text-lg font-bold text-foreground mb-2">Nincs kutatási adat</h4>
                                      <p className="text-muted-foreground max-w-xs mx-auto">Ehhez a poszthoz nem készültek kutatási adatok vagy nem adtál meg forrást.</p>
                                    </div>
                                  )}
                                </div>
                              )}
                          </div>

                          <div className="p-8 bg-muted/30 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-6">
                            <div className="flex flex-col gap-2">
                              <button
                                onClick={() => setIsBugDiagnosisModalOpen(true)}
                                className="text-sm font-medium text-primary hover:text-primary/80 transition-colors underline underline-offset-4 decoration-primary/30 hover:decoration-primary text-left w-fit flex items-center gap-1.5"
                              >
                                <Sparkles className="w-4 h-4" />
                                Probléma van a generált poszttal? Elemezzük!
                              </button>
                            </div>

                            <p className="text-xs text-muted-foreground font-medium italic text-center sm:text-right">
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <CampaignMode
              styleProfile={styleProfile}
              brandKits={brandKits}
              activeBrandKitId={activeBrandKitId}
              onBrandKitChange={async (id) => {
                setActiveBrandKitId(id);
                if (user) {
                  await updateDoc(doc(db, "users", user.uid), {
                    activeBrandKitId: id || null,
                  });
                }
              }}
              generateAIImage={wrappedGenerateAIImage}
              setIsGenerating={setIsGenerating}
              isGenerating={isGenerating}
              generationStep={generationStep}
              profileData={profileData}
              setGenerationStep={setGenerationStep}
              uploadedFiles={uploadedFiles}
              fileAnalysis={fileAnalysis}
            />
          )}
        </div>

        {/* Edit Modal */}
        <AnimatePresence>
          {isEditModalOpen && (
            <EditModal
              isOpen={isEditModalOpen}
              onClose={() => setIsEditModalOpen(false)}
              platform={activePlatform}
              initialContent={generatedContents[activePlatform] || createContentPackage("")}
              initialTitle={generatedTitles[activePlatform] || ""}
              initialSlides={generatedSlides[activePlatform]}
              onSave={(newContentPackage, newTitle, newSlides) => {
                setGeneratedContents((prev) => ({
                  ...prev,
                  [activePlatform]: newContentPackage,
                }));
                if (
                  generatedVariations[activePlatform] &&
                  generatedVariations[activePlatform].length > 1
                ) {
                  const currentIndex =
                    selectedVariationIndex[activePlatform] || 0;
                  setGeneratedVariations((prev) => {
                    const newVars = [...prev[activePlatform]];
                    newVars[currentIndex] = newContentPackage;
                    return { ...prev, [activePlatform]: newVars };
                  });
                }
                setGeneratedTitles((prev) => ({
                  ...prev,
                  [activePlatform]: newTitle,
                }));
                if (newSlides)
                  setGeneratedSlides((prev) => ({
                    ...prev,
                    [activePlatform]: newSlides,
                  }));
                
                const currentImages = generatedImages[activePlatform] || [];
                updateCurrentDraft(newContentPackage.html, newTitle, newSlides, currentImages[0] || null, currentImages);
                setIsEditModalOpen(false);
              }}
              generatedImages={generatedImages}
              setGeneratedImages={setGeneratedImages}
              handleImageUpload={handleImageUpload}
              generateAIImage={wrappedGenerateAIImage}
              generateAIText={generateAIText}
              formData={formData}
              handleInputChange={handleInputChange}
              profileData={profileData}
              setIsGenerating={setIsGenerating}
              setGenerationStep={setGenerationStep}
              isGenerating={isGenerating}
              setEnlargedImage={setEnlargedImage}
              researchData={researchData[activePlatform]}
              researchSources={researchSources[activePlatform]}
              isAdmin={isAdmin}
              onReportError={openBugDiagnosisChat}
              chatItem={chatItem}
              setChatItem={setChatItem}
              generatedVariations={generatedVariations}
              selectedVariationIndex={selectedVariationIndex}
              onVariationChange={(idx) => {
                setSelectedVariationIndex((prev) => ({
                  ...prev,
                  [activePlatform]: idx,
                }));
                const variation = generatedVariations[activePlatform][idx];
                setGeneratedContents((prev) => ({
                  ...prev,
                  [activePlatform]: variation,
                }));
                
                // Update slides to match variation if available
                const platformVariations = generatedSlidesVariations[activePlatform];
                if (platformVariations && platformVariations[idx]) {
                  setGeneratedSlides(prev => ({
                    ...prev,
                    [activePlatform]: platformVariations[idx]
                  }));
                }
              }}
              generatedCreditCosts={generatedCreditCosts}
            />
          )}
        </AnimatePresence>

        {/* History Edit Modal */}
        <AnimatePresence>
          {editingHistoryItem && (
            <HistoryEditModal
              item={editingHistoryItem}
              content={editHistoryContent}
              setContent={setEditHistoryContent}
              image={editHistoryImage}
              setImage={setEditHistoryImage}
              slides={editHistorySlides}
              setSlides={setEditHistorySlides}
              onClose={() => setEditingHistoryItem(null)}
              onSave={handleHistoryEditSave}
              isSaving={isSavingHistory}
              profileData={profileData}
              platform={editingHistoryItem.platform}
              setEnlargedImage={setEnlargedImage}
              isAdmin={isAdmin}
              onReportError={() => openBugDiagnosisChat(editingHistoryItem)}
              onAIChat={() => setChatItem({ content: editHistoryContent })}
              chatItem={chatItem}
              setChatItem={setChatItem}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {isBugDiagnosisModalOpen && (
            <BugDiagnosisModal
              isOpen={isBugDiagnosisModalOpen}
              onClose={() => setIsBugDiagnosisModalOpen(false)}
              onComplete={handleBugDiagnosisComplete}
              platform={reportingItem?.platform || activePlatform}
              postData={reportingItem}
            />
          )}
        </AnimatePresence>

        {/* Approval Modal */}
        <AnimatePresence>
          {isApprovalModalOpen && (
            <ApprovalModal
              isOpen={isApprovalModalOpen}
              onClose={() => setIsApprovalModalOpen(false)}
              onConfirm={confirmApproval}
              mode={approvalMode}
              setMode={setApprovalMode}
              scheduledDate={scheduledDate}
              setScheduledDate={setScheduledDate}
              isSaving={isGenerating}
            />
          )}
        </AnimatePresence>

        <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--muted-foreground);
        }
        .quill-editor-container .ql-container {
          border-bottom-left-radius: 1rem;
          border-bottom-right-radius: 1rem;
          background: var(--card);
          color: var(--foreground);
          font-family: 'Inter', sans-serif;
          font-size: 1rem;
          border-color: var(--border) !important;
        }
        .quill-editor-container .ql-toolbar {
          border-top-left-radius: 1rem;
          border-top-right-radius: 1rem;
          background: var(--muted);
          border-color: var(--border) !important;
        }
        .quill-editor-container .ql-editor {
          min-height: 300px;
          color: var(--foreground);
        }
        .quill-editor-container .ql-editor.ql-blank::before {
          color: var(--muted-foreground);
          opacity: 0.6;
        }
      `}</style>

        {showOnboarding && (
          <Onboarding
            onComplete={async () => {
              if (user) {
                await updateDoc(doc(db, "users", user.uid), {
                  onboardingCompleted: true,
                });
              }
            }}
          />
        )}
      </div>
      <ImageModal
        isOpen={!!enlargedImage}
        onClose={() => setEnlargedImage(null)}
        imageUrl={enlargedImage || ""}
      />
      <BrandProfileSelectorModal
        isOpen={isBrandSelectorOpen}
        onClose={() => setIsBrandSelectorOpen(false)}
      />
      <MediaSelectorModal
        isOpen={isMediaSelectorOpen}
        multiple={true}
        onClose={() => setIsMediaSelectorOpen(false)}
        onSelect={(urls) => {
          setGeneratedImages((prev) => {
            const current = prev[activePlatform] || [];
            // Merge unique URLs
            const unique = [...new Set([...current, ...urls])];
            return {
              ...prev,
              [activePlatform]: unique,
            };
          });
          handleInputChange("hasImage", true);
        }}
        initialSelected={generatedImages[activePlatform] || []}
      />
    </div>
  );
}

// Sub-component for editing content and images
function EditModal({
  isOpen,
  onClose,
  platform,
  initialContent,
  initialTitle,
  initialSlides,
  onSave,
  generatedImages,
  setGeneratedImages,
  handleImageUpload,
  generateAIImage,
  generateAIText,
  formData,
  handleInputChange,
  profileData,
  setIsGenerating,
  setGenerationStep,
  isGenerating,
  setEnlargedImage,
  researchData,
  researchSources,
  isAdmin,
  onReportError,
  chatItem,
  setChatItem,
  generatedVariations,
  selectedVariationIndex,
  onVariationChange,
  generatedCreditCosts,
}: {
  isOpen: boolean;
  onClose: () => void;
  platform: Platform;
  initialContent: ContentPackage;
  initialTitle: string;
  initialSlides?: CarouselSlide[];
  onSave: (content: ContentPackage, title: string, slides?: CarouselSlide[]) => void;
  generatedImages: Record<string, string[]>;
  setGeneratedImages: React.Dispatch<
    React.SetStateAction<Record<string, string[]>>
  >;
  handleImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  generateAIImage: (
    prompt: string,
    aspectRatio?: string,
  ) => Promise<string | null>;
  generateAIText: (prompt: string) => Promise<string | undefined>;
  formData: any;
  handleInputChange: (fieldId: string, value: any) => void;
  profileData: any;
  setIsGenerating: (isGenerating: boolean) => void;
  setGenerationStep: (step: string | null) => void;
  isGenerating: boolean;
  setEnlargedImage: (image: string | null) => void;
  researchData?: string;
  researchSources?: string[];
  isAdmin?: boolean;
  onReportError: () => void;
  chatItem: { content: string } | null;
  setChatItem: (item: { content: string } | null) => void;
  generatedVariations: Record<string, string[]>;
  selectedVariationIndex: Record<string, number>;
  onVariationChange: (index: number) => void;
  generatedCreditCosts: Record<string, number>;
}) {
  const [editedMarkdown, setEditedMarkdown] = useState(initialContent.markdown);
  const [isDirty, setIsDirty] = useState(false);

  // Derived content package for previews/saving
  const editedContentPackage = useMemo(() => createContentPackage(editedMarkdown), [editedMarkdown]);

  useEffect(() => {
    setIsDirty(false);
  }, [isOpen]);

  const handleModalClose = () => {
    if (isDirty) {
      if (window.confirm("Vannak nem mentett változtatásaid. Biztosan kilépsz mentés nélkül?")) {
        onClose();
      }
    } else {
      onClose();
    }
  };

  // Sync editedContent when initialContent changes (e.g. variation changed)
  useEffect(() => {
    setEditedMarkdown(initialContent.markdown);
  }, [initialContent]);

  const [editedTitle, setEditedTitle] = useState(initialTitle);
  const [editedSlides, setEditedSlides] = useState<CarouselSlide[]>(
    initialSlides || [],
  );
  const [isGeneratingLocal, setIsGeneratingLocal] = useState(false);
  const [isGeneratingText, setIsGeneratingText] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [activeRightTab, setActiveRightTab] = useState<"image" | "research">(
    "image",
  );

  const safeImages = Array.isArray(generatedImages?.[platform]) 
    ? generatedImages[platform] 
    : (typeof generatedImages?.[platform] === 'string' ? [generatedImages[platform] as string] : []);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 pointer-events-none">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-[#0F2E48]/60 backdrop-blur-md pointer-events-auto"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 0 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 0 }}
        className="relative bg-card/95 backdrop-blur-xl rounded-[40px] w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] flex flex-col border border-white/10 pointer-events-auto"
      >
        <div className="p-8 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center shadow-inner">
              <Edit3 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-black text-foreground tracking-tight">
                Tartalom szerkesztése
              </h2>
              <p className="text-sm text-muted-foreground font-medium">
                Módosítsd a szöveget és a borítóképet
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {(isAdmin || ["business", "enterprise"].includes(profileData?.planId)) && (
              <button
                onClick={() => setChatItem({ content: editedMarkdown })}
                className="flex items-center gap-2 py-2 px-3 sm:px-4 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl transition-all shadow-sm active:scale-95 group"
                title="Szerkesztő Chat - Finomhangold a posztot az AI segítségével"
              >
                <MessageSquare className="w-5 h-5" />
                <span className="text-[11px] font-black uppercase tracking-widest hidden sm:block">Chat</span>
              </button>
            )}
            <button
              onClick={onReportError}
              className="flex items-center gap-2 py-2 px-3 sm:px-4 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-xl transition-all shadow-sm active:scale-95 group"
              title="AI Probléma Elemzés - Technikai diagnózis készítése és hibajelentés"
            >
              <Sparkles className="w-5 h-5" />
              <span className="text-[11px] font-black uppercase tracking-widest hidden sm:block">Elemzés</span>
            </button>
            <button
              onClick={handleModalClose}
              className="p-3 hover:bg-muted rounded-xl transition-all active:scale-95 bg-muted/50 ml-2"
            >
              <X className="w-6 h-6 text-muted-foreground" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* AI Helpers Info - Legend */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-[24px] bg-primary/5 border border-primary/10">
            {(isAdmin || ["business", "enterprise"].includes(profileData?.planId)) && (
                <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                        <MessageSquare className="w-4 h-4 text-primary" />
                    </div>
                    <div className="space-y-1">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">Szerkesztő Chat</h4>
                        <p className="text-[10px] text-muted-foreground leading-tight font-medium">Interaktív párbeszéd az AI-val a tartalom finomhangolásához.</p>
                    </div>
                </div>
            )}
            <div className="flex gap-3">
                <div className="w-8 h-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <div className="space-y-1">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-primary">AI Probléma elemzés</h4>
                    <p className="text-[10px] text-muted-foreground leading-tight font-medium">Technikai diagnózis, ha a tartalom nem megfelelően generálódott.</p>
                </div>
            </div>
          </div>

          {/* Credit Breakdown - Always visible if cost is present */}
          {generatedCreditCosts[platform] > 0 && (
            <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 flex items-center justify-between animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <div className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Generált tartalom költsége</div>
                  <div className="text-sm font-bold text-primary">Összesen: {generatedCreditCosts[platform]} kredit</div>
                </div>
              </div>
            </div>
          )}

          {/* Variation Selector in Editor */}
          {generatedVariations[platform] && generatedVariations[platform].length > 1 && (
            <div className="bg-muted/30 p-4 rounded-2xl border border-border shadow-inner">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Másik variáció választása
                </h3>
                <span className="text-[10px] font-black text-primary uppercase bg-primary/10 px-2 py-0.5 rounded-md">
                   {selectedVariationIndex[platform] + 1} / {generatedVariations[platform].length}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {generatedVariations[platform].map((variation, idx) => {
                  const match = variation.match(/<h3[^>]*>(.*?)<\/h3>/i);
                  const label = match ? match[1].replace(/^\d+\.\s*Variáció:\s*/i, "") : `${idx + 1}. Variáció`;
                  const isSelected = selectedVariationIndex[platform] === idx;
                  
                  return (
                    <button
                      key={idx}
                      onClick={() => onVariationChange(idx)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${
                        isSelected 
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "bg-background border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Title Edit (for WordPress) */}
          {platform === "wordpress" && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                Cím
              </label>
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="w-full text-2xl font-black text-foreground border-none focus:ring-0 p-0 placeholder:text-muted-foreground/30"
                placeholder="Bejegyzés címe..."
              />
            </div>
          )}

          {/* Carousel Slides Editor */}
          {editedSlides.length > 0 && (
            <div className="space-y-6">
              <label className="glass-label">
                Slide-ok szerkesztése
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {editedSlides.map((slide, index) => (
                  <div
                    key={slide.id}
                    className="bg-muted/30 rounded-2xl p-6 border border-border space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-primary uppercase bg-primary/5 px-2 py-0.5 rounded-md">
                        {index + 1}. Slide
                      </span>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                        Szöveg a képen
                      </label>
                      <textarea
                        value={slide.text}
                        onChange={(e) => {
                          const newSlides = [...editedSlides];
                          newSlides[index].text = e.target.value;
                          setEditedSlides(newSlides);
                        }}
                        className="glass-input w-full text-xs h-20 resize-none shadow-sm"
                      />
                    </div>

                    <div className="space-y-4">
                      <div className="aspect-square bg-background rounded-xl overflow-hidden border border-border relative group shadow-sm">
                        {slide.image ? (
                          <>
                            <img
                              src={slide.image}
                              alt={`Slide ${index + 1}`}
                              className="w-full h-full object-cover cursor-zoom-in group-hover:scale-105 transition-transform duration-700"
                              referrerPolicy="no-referrer"
                              onClick={() => setEnlargedImage(slide.image)}
                            />
                            {/* Visual Text Overlay Editor */}
                            <div className={`absolute inset-x-4 flex flex-col items-center justify-center transition-all duration-300 ${
                              slide.textPosition === 'top' ? 'top-8' : 
                              slide.textPosition === 'bottom' ? 'bottom-8' : 'top-1/2 -translate-y-1/2'
                            }`}>
                              <div className="w-full relative group/text">
                                <textarea
                                  value={slide.text}
                                  onChange={(e) => {
                                    const newSlides = [...editedSlides];
                                    newSlides[index].text = e.target.value;
                                    setEditedSlides(newSlides);
                                  }}
                                  style={{
                                    fontFamily: slide.fontFamily || 'Inter',
                                    color: slide.textColor || '#ffffff',
                                    fontSize: `${slide.fontSize || 16}px`,
                                    textAlign: slide.textAlign || 'center'
                                  }}
                                  className="w-full bg-black/40 backdrop-blur-md font-black p-4 rounded-xl border-2 border-white/20 focus:border-white/60 focus:ring-0 transition-all resize-none shadow-2xl"
                                  placeholder="Írd ide a képre kerülő szöveget..."
                                  rows={3}
                                />
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-white text-[#0F2E48] text-[8px] font-black uppercase rounded shadow-sm opacity-0 group-hover/text:opacity-100 transition-opacity">
                                  Szöveg a képen
                                </div>
                              </div>
                              
                              {/* Overlay Style Controls */}
                              <div className="mt-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
                                <select 
                                  value={slide.textPosition || 'middle'}
                                  onChange={(e) => {
                                    const newSlides = [...editedSlides];
                                    newSlides[index].textPosition = e.target.value as any;
                                    setEditedSlides(newSlides);
                                  }}
                                  className="bg-black/60 text-white text-[8px] font-bold rounded-lg px-2 py-1 outline-none border border-white/10"
                                >
                                  <option value="top">Fent</option>
                                  <option value="middle">Közép</option>
                                  <option value="bottom">Lent</option>
                                </select>
                                <select 
                                  value={slide.textAlign || 'center'}
                                  onChange={(e) => {
                                    const newSlides = [...editedSlides];
                                    newSlides[index].textAlign = e.target.value as any;
                                    setEditedSlides(newSlides);
                                  }}
                                  className="bg-black/60 text-white text-[8px] font-bold rounded-lg px-2 py-1 outline-none border border-white/10"
                                >
                                  <option value="left">Bal</option>
                                  <option value="center">Közép</option>
                                  <option value="right">Jobb</option>
                                </select>
                                <input 
                                  type="color" 
                                  value={slide.textColor || '#ffffff'}
                                  onChange={(e) => {
                                    const newSlides = [...editedSlides];
                                    newSlides[index].textColor = e.target.value;
                                    setEditedSlides(newSlides);
                                  }}
                                  className="w-6 h-6 rounded-lg bg-black/60 border border-white/10 p-0 cursor-pointer overflow-hidden"
                                />
                                <input 
                                  type="number"
                                  value={slide.fontSize || 16}
                                  onChange={(e) => {
                                    const newSlides = [...editedSlides];
                                    newSlides[index].fontSize = parseInt(e.target.value);
                                    setEditedSlides(newSlides);
                                  }}
                                  className="w-10 bg-black/60 text-white text-[8px] font-bold rounded-lg px-1 py-1 border border-white/10"
                                />
                              </div>
                            </div>
                          </>
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground/40 gap-1">
                            <ImageIcon className="w-6 h-6 opacity-20" />
                            <span className="text-[8px] font-bold uppercase tracking-widest opacity-30">
                              Nincs kép
                            </span>
                          </div>
                        )}
                        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {slide.image && (
                            <button
                              onClick={() => {
                                const newSlides = [...editedSlides];
                                newSlides[index].image = null;
                                setEditedSlides(newSlides);
                              }}
                              className="p-1.5 bg-black/60 hover:bg-red-500/80 rounded-lg text-white transition-all backdrop-blur-md"
                              title="Kép törlése"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                            Kép prompt
                          </label>
                          <span className="text-[8px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">Rövid leírás az AI-nak</span>
                        </div>
                        <textarea
                          value={slide.imagePrompt || ""}
                          onChange={(e) => {
                            const newSlides = [...editedSlides];
                            newSlides[index].imagePrompt = e.target.value;
                            setEditedSlides(newSlides);
                          }}
                          placeholder="Írd le a képet az AI-nak..."
                          className="glass-input w-full text-[10px] h-14 resize-none shadow-sm"
                        />
                      </div>

                      <div className="flex flex-col gap-2">
                        <button
                          onClick={async () => {
                            if (!profileData || profileData.credits < 2) {
                              toast.error(
                                "Nincs elég kredited a kép újragenerálásához!",
                              );
                              return;
                            }
                            setIsGenerating(true);
                            setGenerationStep(
                              "Kép újragenerálása...",
                            );
                            try {
                              const url = await generateAIImage(
                                slide.imagePrompt ||
                                  "Modern, professional social media image",
                                "1:1",
                              );
                              if (url) {
                                const newSlides = [...editedSlides];
                                newSlides[index].image = url;
                                setEditedSlides(newSlides);
                                if (auth.currentUser) {
                                  // Use deductCredits instead of direct increment
                                  const costResult = {
                                    total_cost: 2,
                                    base_cost: 0,
                                    additional_cost: 0,
                                    regeneration_cost: 2,
                                    breakdown: [{ item: "Carousel slide kép újragenerálás", credits: 2 }]
                                  };

                                  const deduction = await deductCredits(auth.currentUser.uid, costResult, {
                                    description: `Carousel slide kép újragenerálás`,
                                    platform: platform,
                                    thumbnail: url
                                  });

                                  if (!deduction.success) {
                                    toast.error(deduction.message === "Insufficient credits" ? "Nincs elég kredited a kép újragenerálásához!" : deduction.message);
                                    return;
                                  }
                                  
                                  toast.success(
                                    "Kép újragenerálva! Levonva: 2 kredit.",
                                  );
                                }
                              }
                            } catch (e) {
                              toast.error("Hiba a kép generálása közben.");
                            } finally {
                              setIsGenerating(false);
                              setGenerationStep(null);
                            }
                          }}
                          className="w-full flex items-center justify-center gap-2 py-2 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl text-[10px] font-bold transition-all active:scale-95"
                        >
                          <Sparkles className="w-3 h-3" />
                          Újragenerálás (2 kredit)
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Text Editor */}
            <div className="space-y-6">
              <div className="flex flex-col gap-3">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center justify-between">
                  <span>{editedSlides.length > 0 ? "Leírás / Caption" : "Szövegtörzs"}</span>
                  <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[9px] font-black">AI SZERKESZTÉS: 0.5 KREDIT</span>
                </label>
                
                <div className="flex gap-2">
                  <input
                    type="text"
                    id="ai-tweak-input"
                    placeholder="Pl: Legyen profibb a hangnem..."
                    className="flex-1 bg-white border border-border/60 rounded-xl px-4 py-2 text-xs focus:border-primary/50 outline-none transition-all"
                    onKeyDown={async (e) => {
                      if (e.key === 'Enter') {
                        const input = e.currentTarget;
                        if (!input.value.trim()) return;
                        setIsGeneratingText(true);
                        try {
                          const prompt = `Alakítsd át az alábbi szöveget ezen instrukció alapján: "${input.value}". A kimenet CSAK a módosított szöveg legyen, mindenféle bevezető vagy magyarázat nélkül.\n\nSzöveg:\n${editedMarkdown}`;
                          const result = await generateAIText(prompt);
                          if (result) setEditedMarkdown(result);
                          input.value = '';
                          toast.success("AI szerkesztés sikeres!");
                        } finally {
                          setIsGeneratingText(false);
                        }
                      }
                    }}
                  />
                  <button
                    onClick={async () => {
                      const input = document.getElementById('ai-tweak-input') as HTMLInputElement;
                      if (!input?.value.trim()) return;
                      setIsGeneratingText(true);
                      try {
                        const prompt = `Alakítsd át az alábbi szöveget ezen instrukció alapján: "${input.value}". A kimenet CSAK a módosított szöveg legyen, mindenféle bevezető vagy magyarázat nélkül.\n\nSzöveg:\n${editedMarkdown}`;
                        const result = await generateAIText(prompt);
                        if (result) setEditedMarkdown(result);
                        input.value = '';
                        toast.success("AI szerkesztés sikeres!");
                      } finally {
                        setIsGeneratingText(false);
                      }
                    }}
                    disabled={isGeneratingText}
                    className="bg-primary text-white p-2.5 rounded-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                  >
                    <Sparkles className={`w-4 h-4 ${isGeneratingText ? 'animate-pulse' : ''}`} />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <textarea
                  value={editedMarkdown}
                  onChange={(e) => {
                    setEditedMarkdown(e.target.value);
                    setIsDirty(true);
                  }}
                  className="w-full h-[400px] p-6 bg-muted/50 border border-border rounded-[32px] focus:ring-2 focus:ring-primary/20 outline-none resize-none font-medium custom-scrollbar text-sm leading-relaxed"
                  placeholder="Tartalom szerkesztése (Markdown támogatott)..."
                />
              </div>
              <div className="pt-8 flex flex-col items-center gap-1">
                <button
                  onClick={async () => {
                    if (!profileData || profileData.credits < 1) {
                      toast.error(
                        "Nincs elég kredited a szöveg újragenerálásához!",
                      );
                      return;
                    }
                    setIsGenerating(true);
                    setGenerationStep("Tartalom újragenerálása...");
                    try {
                      const prompt = `Kérlek írd újra ezt a social media posztot egy friss, új megközelítéssel. 
                      Platform: ${platform}
                      Eredeti szöveg: ${editedMarkdown}
                      
                      A választ Markdown formátumban add vissza.`;
                      const newText = await generateAIText(prompt);
                      if (newText && auth.currentUser) {
                        const costResult = {
                          total_cost: 1,
                          base_cost: 0,
                          additional_cost: 0,
                          regeneration_cost: 1,
                          breakdown: [{ item: "Szöveg újragenerálás", credits: 1 }]
                        };

                        const deduction = await deductCredits(auth.currentUser.uid, costResult, {
                          description: `Szöveg újragenerálás`,
                          platform: platform,
                        });

                        if (deduction.success) {
                          setEditedMarkdown(newText);
                          toast.success("Szöveg újragenerálva! Levonva: 1 kredit.");
                        } else {
                          toast.error(deduction.message);
                        }
                      }
                    } catch (e) {
                      toast.error("Hiba a szöveg generálása közben.");
                    } finally {
                      setIsGenerating(false);
                      setGenerationStep(null);
                    }
                  }}
                  disabled={isGeneratingText}
                  className="glass-btn-primary px-4 py-2 flex items-center gap-2 disabled:opacity-50"
                >
                  {isGeneratingText ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  Szöveg újragenerálása
                </button>
                <span className="text-[10px] text-muted-foreground font-medium">
                  Szöveg újragenerálása: 1 kredit
                </span>
              </div>
            </div>

            {/* Right Column: Image or Research */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                  {activeRightTab === "image" ? "Borítókép" : "Kutatási adatok"}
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
                <div className="space-y-4">
                  <div className="bg-muted rounded-2xl p-4 border border-border">
                    <div className="grid grid-cols-2 gap-3">
                      {safeImages.map((url, idx) => (
                        <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group border border-white/10 shadow-sm">
                          <img
                            src={url}
                            alt={`Cover ${idx}`}
                            className="w-full h-full object-cover cursor-zoom-in group-hover:scale-110 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                            onClick={() => setEnlargedImage(url)}
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button
                              onClick={() =>
                                setGeneratedImages((prev) => {
                                  const pImages = Array.isArray(prev[platform]) ? prev[platform] : (typeof prev[platform] === 'string' ? [prev[platform] as string] : []);
                                  return {
                                    ...prev,
                                    [platform]: pImages.filter((_, i) => i !== idx),
                                  };
                                })
                              }
                              className="p-2 bg-white/10 backdrop-blur-md rounded-full hover:bg-red-500/20 text-white transition-all active:scale-95 border border-white/20"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      ))}
                      
                      {/* Empty state / placeholder */}
                      {safeImages.length === 0 && (
                        <div className="col-span-2 aspect-video bg-background/50 rounded-2xl flex flex-col items-center justify-center text-muted-foreground gap-2 border-2 border-dashed border-border">
                          <ImageIcon className="w-8 h-8 opacity-20" />
                          <span className="text-[10px] font-bold uppercase tracking-widest opacity-30">
                            Nincs borítókép
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2 p-1 bg-muted rounded-full">
                      <label className="flex-1 py-1 px-3 text-[10px] font-bold uppercase rounded-full cursor-pointer hover:bg-background transition-all flex items-center justify-center gap-2">
                        <Upload className="w-3 h-3" />
                        Feltöltés
                        <input
                          type="file"
                          className="hidden"
                          onChange={handleImageUpload}
                          accept="image/*"
                          multiple
                        />
                      </label>
                      <button
                        onClick={() => handleInputChange("imageSource", "ai")}
                        className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-full transition-all active:scale-95 ${
                          formData.imageSource === "ai"
                            ? "bg-background shadow-sm text-primary"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        AI Generálás
                      </button>
                    </div>

                    {formData.imageSource === "ai" && (
                      <div className="space-y-3">
                        <textarea
                          placeholder="Milyen képet generáljunk? (pl. Modern iroda, napfényes terasz...)"
                          value={formData.imagePrompt || ""}
                          onChange={(e) =>
                            handleInputChange("imagePrompt", e.target.value)
                          }
                          className="glass-input w-full text-xs h-24 resize-none shadow-sm"
                        />
                        <div className="flex flex-col items-center gap-1">
                          <button
                            onClick={async () => {
                              if (!auth.currentUser) return;

                              const costResult = calculateCredits({
                                platform: platform,
                                postTypeId: "general", // Fallback to general cover
                                formData: formData || {},
                                isRegeneration: true,
                                regenerationType: "general_image",
                              });

                              setIsGenerating(true);
                              setGenerationStep("Borítókép újragenerálása...");
                              try {
                                const url = await generateAIImage(
                                  formData.imagePrompt,
                                  "16:9",
                                );
                                if (url) {
                                  const deduction = await deductCredits(auth.currentUser.uid, costResult, {
                                    description: `Borítókép újragenerálás`,
                                    platform: platform,
                                    thumbnail: url.startsWith("data:image") ? await resizeImage(url, 200, 0.6).catch(() => null) : url
                                  });

                                  if (!deduction.success) {
                                    toast.error(deduction.message === "Insufficient credits" ? "Nincs elég kredited a kép újragenerálásához!" : deduction.message);
                                    setIsGenerating(false);
                                    setGenerationStep(null);
                                    return;
                                  }

                                  setGeneratedImages((prev) => ({
                                    ...prev,
                                    [platform]: [...(prev[platform] || []), url],
                                  }));
                                  
                                  toast.success(`Kép újragenerálva! (Levonva: ${costResult.total_cost} kredit)`);
                                }
                              } catch (e) {
                                toast.error("Hiba a kép generálása közben.");
                              } finally {
                                setIsGenerating(false);
                                setGenerationStep(null);
                              }
                            }}
                            disabled={isGenerating || !formData.imagePrompt}
                            className="glass-btn-primary px-4 py-2 flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {isGenerating ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Sparkles className="w-4 h-4" />
                            )}
                            Újragenerálás AI-al
                          </button>
                          <span className="text-[10px] text-muted-foreground font-medium">
                            Kép újragenerálása: 3 kredit
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-muted/30 rounded-2xl p-6 border border-border h-[550px] overflow-y-auto custom-scrollbar">
                  {researchData ? (
                    <div className="space-y-6">
                      <div
                        className="text-sm text-foreground leading-relaxed prose prose-sm max-w-none prose-headings:text-foreground prose-p:text-muted-foreground prose-strong:text-foreground prose-li:text-muted-foreground"
                        dangerouslySetInnerHTML={{
                          __html: DOMPurify.sanitize(researchData),
                        }}
                      />
                      {researchSources && researchSources.length > 0 && (
                        <div className="pt-6 border-t border-border">
                          <h4 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3">
                            Források
                          </h4>
                          <ul className="space-y-2">
                            {researchSources.map((source, idx) => (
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
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-2 opacity-40">
                      <Search className="w-8 h-8" />
                      <p className="text-xs font-medium">Nincs kutatási adat</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-border bg-muted/50 flex justify-end gap-3">
          <button
            onClick={handleModalClose}
            className="px-6 py-3 bg-transparent border border-border text-foreground font-bold rounded-xl hover:bg-muted transition-all active:scale-95"
          >
            Mégse
          </button>
          <button
            onClick={() =>
              onSave(
                editedContentPackage,
                editedTitle,
                editedSlides.length > 0 ? editedSlides : undefined,
              )
            }
            className="glass-btn-primary px-6 py-3 flex items-center justify-center gap-2"
          >
            Változtatások mentése
          </button>
        </div>
        {/* Chat Modal */}
        {chatItem && (
          <ChatModal
            isOpen={!!chatItem}
            onClose={() => setChatItem(null)}
            postContent={chatItem.content}
            onUpdateContent={(newContent) => {
              setEditedMarkdown(newContent);
              setChatItem({ content: newContent });
            }}
          />
        )}
      </motion.div>
    </div>,
    document.body,
  );
}

const GOOGLE_FONTS = [
  { name: "Inter (Modern)", value: "'Inter', sans-serif" },
  { name: "Playfair Display (Elegáns)", value: "'Playfair Display', serif" },
  { name: "Space Grotesk (Tech)", value: "'Space Grotesk', sans-serif" },
  { name: "Montserrat (Klasszikus)", value: "'Montserrat', sans-serif" },
  { name: "Outfit (Minimál)", value: "'Outfit', sans-serif" },
  { name: "Bebas Neue (Vastag)", value: "'Bebas Neue', cursive" },
];

function HistoryEditModal({
  item,
  content,
  setContent,
  image,
  setImage,
  slides,
  setSlides,
  onClose,
  onSave,
  isSaving,
  profileData,
  platform,
  setEnlargedImage,
  isAdmin,
  onReportError,
  onAIChat,
  chatItem,
  setChatItem,
}: {
  item: any;
  content: string; // This will now be Markdown
  setContent: (c: string) => void;
  image: string | null;
  setImage: (i: string | null) => void;
  slides: CarouselSlide[];
  setSlides: (s: CarouselSlide[]) => void;
  onClose: () => void;
  onSave: () => void;
  isSaving: boolean;
  profileData: any;
  platform: string;
  setEnlargedImage: (image: string | null) => void;
  isAdmin?: boolean;
  onReportError?: () => void;
  onAIChat?: () => void;
  chatItem: { content: string } | null;
  setChatItem: (item: { content: string } | null) => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [regeneratingSlideIndex, setRegeneratingSlideIndex] = useState<number | null>(null);
  const [generationStep, setGenerationStep] = useState<string | null>(null);
  const [imagePrompt, setImagePrompt] = useState("");

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 pointer-events-none">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-background/60 backdrop-blur-md pointer-events-auto"
      />
      <div className="w-full max-w-5xl pointer-events-auto">
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 0 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 0 }}
          className="relative w-full bg-card border border-border rounded-lg shadow-2xl overflow-hidden"
        >
          <div className="p-4 border-b border-border flex items-center justify-between bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-primary/10 rounded-lg text-primary">
                <Edit3 className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-foreground tracking-tight">
                Tartalom szerkesztése
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {(isAdmin || ["business", "enterprise"].includes(profileData?.planId)) && (
                <button
                  onClick={onAIChat}
                  className="p-1.5 hover:bg-primary/10 rounded-full transition-all text-muted-foreground hover:text-primary"
                  title="Chat az AI-val"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={onReportError}
                className="p-1.5 hover:bg-destructive/10 rounded-full transition-all text-muted-foreground hover:text-destructive"
                title="AI Probléma Elemzés"
              >
                <Sparkles className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-accent rounded-full text-muted-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="p-6 space-y-8 custom-scrollbar max-h-[80vh] overflow-y-auto">
            {/* Carousel Slides Editor */}
            {slides && slides.length > 0 && (
              <div className="space-y-6">
                <label className="glass-label">
                  Slide-ok szerkesztése
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {slides.map((slide, index) => (
                    <div
                      key={slide.id}
                      className="bg-muted/30 rounded-2xl p-6 border border-border space-y-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-primary uppercase bg-primary/5 px-2 py-0.5 rounded-md">
                          {index + 1}. Slide
                        </span>
                        {index === 0 && (
                          <span className="text-[9px] font-bold text-amber-500 bg-amber-500/5 px-2 py-0.5 rounded-md border border-amber-500/20">
                            BORÍTÓKÉP
                          </span>
                        )}
                      </div>

                      {/* Visual Preview with Text Layer */}
                      <div className="space-y-4">
                        <div className="aspect-square bg-background rounded-xl overflow-hidden border border-border relative group shadow-inner">
                          {slide.image ? (
                            <>
                              <img
                                src={slide.image}
                                alt={`Slide ${index + 1}`}
                                className="w-full h-full object-cover cursor-zoom-in"
                                referrerPolicy="no-referrer"
                                onClick={() => setEnlargedImage(slide.image)}
                              />
                              {/* Design Overlay Layer */}
                              <div
                                className="absolute inset-0 p-6 flex flex-col pointer-events-none transition-all duration-300"
                                style={{
                                  justifyContent:
                                    slide.textPosition === "top"
                                      ? "flex-start"
                                      : slide.textPosition === "bottom"
                                        ? "flex-end"
                                        : "center",
                                  backgroundColor: `rgba(0,0,0,${(slide.overlayOpacity ?? 30) / 100})`,
                                }}
                              >
                                <div
                                  className="w-full relative pointer-events-auto"
                                  style={{
                                    textAlign: slide.textAlign || "center",
                                  }}
                                >
                                  <textarea
                                    value={slide.text}
                                    onChange={(e) => {
                                      const newSlides = [...slides];
                                      newSlides[index].text = e.target.value;
                                      setSlides(newSlides);
                                    }}
                                    className="font-bold leading-tight break-words max-w-full drop-shadow-xl inline-block bg-transparent border-none outline-none resize-none overflow-hidden placeholder-white/50 w-full"
                                    rows={slide.text.split('\n').length || 1}
                                    placeholder="Kattints ide a szöveg szerkesztéséhez..."
                                    style={{
                                      fontFamily:
                                        slide.fontFamily || "'Inter', sans-serif",
                                      fontSize: `${slide.fontSize || 20}px`,
                                      color: slide.textColor || "#ffffff",
                                      textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
                                      textAlign: slide.textAlign || "center",
                                    }}
                                  />
                                </div>
                              </div>
                            </>
                          ) : (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground/40 gap-1">
                              <ImageIcon className="w-10 h-10 opacity-20" />
                              <span className="text-[10px] font-bold uppercase tracking-widest opacity-30">
                                Nincs kép generálva
                              </span>
                            </div>
                          )}
                          
                          {/* Loading Overlay */}
                          {regeneratingSlideIndex === index && (
                             <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-3">
                               <Loader2 className="w-8 h-8 text-primary animate-spin" />
                               <span className="text-[10px] font-black text-primary uppercase tracking-tighter">Generálás...</span>
                             </div>
                          )}

                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-20">
                            <button
                              onClick={() => {
                                const newSlides = [...slides];
                                newSlides[index].image = null;
                                setSlides(newSlides);
                              }}
                              className="p-3 bg-background rounded-full hover:bg-muted transition-all active:scale-95 shadow-lg pointer-events-auto"
                            >
                              <Trash2 className="w-5 h-5 text-red-500" />
                            </button>
                          </div>
                        </div>

                        {/* Design Controls */}
                        <div className="bg-card/50 p-4 rounded-xl border border-border shadow-sm space-y-4">
                          <div className="flex items-center gap-4">
                             <div className="flex-1 space-y-1.5">
                               <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Betűtípus</label>
                               <select
                                 value={slide.fontFamily || "'Inter', sans-serif"}
                                 onChange={(e) => {
                                   const newSlides = [...slides];
                                   newSlides[index].fontFamily = e.target.value;
                                   setSlides(newSlides);
                                 }}
                                 className="w-full bg-muted/50 border border-border rounded-lg px-2 py-1.5 text-[10px] font-bold outline-none ring-primary/20 focus:ring-2"
                               >
                                 {GOOGLE_FONTS.map(f => <option key={f.value} value={f.value}>{f.name}</option>)}
                               </select>
                             </div>
                             <div className="w-20 space-y-1.5">
                               <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Szín</label>
                               <div className="relative h-8 rounded-lg overflow-hidden border border-border">
                                 <input
                                   type="color"
                                   value={slide.textColor || "#ffffff"}
                                   onChange={(e) => {
                                     const newSlides = [...slides];
                                     newSlides[index].textColor = e.target.value;
                                     setSlides(newSlides);
                                   }}
                                   className="absolute -inset-2 w-[150%] h-[150%] cursor-pointer"
                                 />
                               </div>
                             </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest flex justify-between">
                                Méret <span>{slide.fontSize || 20}px</span>
                              </label>
                              <input 
                                type="range"
                                min="12"
                                max="60"
                                step="1"
                                value={slide.fontSize || 20}
                                onChange={(e) => {
                                  const newSlides = [...slides];
                                  newSlides[index].fontSize = parseInt(e.target.value);
                                  setSlides(newSlides);
                                }}
                                className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                              />
                            </div>
                            <div className="space-y-1.5">
                              <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest flex justify-between">
                                Sötétítés <span>{slide.overlayOpacity ?? 30}%</span>
                              </label>
                              <input 
                                type="range"
                                min="0"
                                max="80"
                                step="5"
                                value={slide.overlayOpacity ?? 30}
                                onChange={(e) => {
                                  const newSlides = [...slides];
                                  newSlides[index].overlayOpacity = parseInt(e.target.value);
                                  setSlides(newSlides);
                                }}
                                className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-primary"
                              />
                            </div>
                          </div>

                          <div className="flex gap-2">
                             <div className="flex-1 space-y-1.5">
                               <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Igazítás</label>
                               <div className="flex bg-muted/50 rounded-lg p-1 border border-border">
                                 {(['left', 'center', 'right'] as const).map(align => (
                                   <button
                                     key={align}
                                     onClick={() => {
                                       const newSlides = [...slides];
                                       newSlides[index].textAlign = align;
                                       setSlides(newSlides);
                                     }}
                                     className={`flex-1 py-1 px-2 rounded-md text-[9px] font-black uppercase transition-all ${slide.textAlign === align || (!slide.textAlign && align === 'center') ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                                   >
                                     {align === 'left' ? 'Bal' : align === 'center' ? 'Közép' : 'Jobb'}
                                   </button>
                                 ))}
                               </div>
                             </div>
                             <div className="flex-1 space-y-1.5">
                               <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Pozíció</label>
                               <div className="flex bg-muted/50 rounded-lg p-1 border border-border">
                                 {(['top', 'middle', 'bottom'] as const).map(pos => (
                                   <button
                                     key={pos}
                                     onClick={() => {
                                       const newSlides = [...slides];
                                       newSlides[index].textPosition = pos;
                                       setSlides(newSlides);
                                     }}
                                     className={`flex-1 py-1 px-2 rounded-md text-[9px] font-black uppercase transition-all ${slide.textPosition === pos || (!slide.textPosition && pos === 'middle') ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                                   >
                                     {pos === 'top' ? 'Fent' : pos === 'middle' ? 'Közép' : 'Lent'}
                                   </button>
                                 ))}
                               </div>
                             </div>
                          </div>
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
                                const newSlides = [...slides];
                                newSlides[index].text = e.target.value;
                                setSlides(newSlides);
                              }}
                              placeholder="Pl. Miért fontos a social media?"
                              className="glass-input w-full text-xs shadow-sm font-bold"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                              Rövid leírás / Magyarázat
                            </label>
                            <textarea
                              value={slide.description || ""}
                              onChange={(e) => {
                                const newSlides = [...slides];
                                newSlides[index].description = e.target.value;
                                setSlides(newSlides);
                              }}
                              placeholder="Rövid kiegészítő szöveg..."
                              className="glass-input w-full text-xs h-16 resize-none shadow-sm"
                            />
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                              Vizuális AI Prompt
                            </label>
                            <textarea
                              value={slide.imagePrompt || ""}
                              onChange={(e) => {
                                const newSlides = [...slides];
                                newSlides[index].imagePrompt = e.target.value;
                                setSlides(newSlides);
                              }}
                              placeholder="Írd le a képet az AI-nak..."
                              className="glass-input w-full text-[10px] h-16 resize-none shadow-sm"
                            />
                          </div>

                          <div className="flex flex-col gap-2">
                            <button
                              disabled={isGenerating || regeneratingSlideIndex !== null}
                              onClick={async () => {
                                if (!profileData || profileData.credits < 1) {
                                  toast.error(
                                    "Nincs elég kredited a kép újragenerálásához!",
                                  );
                                  return;
                                }
                                setRegeneratingSlideIndex(index);
                                try {
                                  const url = await generateAIImage(
                                    slide.imagePrompt ||
                                      "Modern, professional social media image",
                                    "1:1",
                                  );
                                  if (url) {
                                    const newSlides = [...slides];
                                    newSlides[index].image = url;
                                    setSlides(newSlides);
                                    
                                    // CRITICAL BUG FIX (Bug 1): If this is the first slide, update the main cover image too
                                    if (index === 0) {
                                      setImage(url);
                                    }

                                    if (auth.currentUser) {
                                      // Use deductCredits instead of direct increment
                                      const costResult = {
                                        total_cost: 5,
                                        base_cost: 0,
                                        additional_cost: 0,
                                        regeneration_cost: 5,
                                        breakdown: [{ item: "Carousel slide kép újragenerálás", credits: 5 }]
                                      };

                                      const deduction = await deductCredits(auth.currentUser.uid, costResult, {
                                        description: `Carousel slide (${index + 1}.) kép újragenerálás`,
                                        platform: platform,
                                        thumbnail: url
                                      });

                                      if (!deduction.success) {
                                        toast.error(deduction.message === "Insufficient credits" ? "Nincs elég kredited a kép újragenerálásához!" : deduction.message);
                                        return;
                                      }
                                      
                                      toast.success(
                                        "Kép újragenerálva! Levonva: 5 kredit.",
                                      );
                                    }
                                  }
                                } catch (e) {
                                  toast.error("Hiba a kép generálása közben.");
                                } finally {
                                  setRegeneratingSlideIndex(null);
                                }
                              }}
                              className="w-full flex items-center justify-center gap-2 py-3 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl text-[10px] font-black uppercase tracking-tight transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {regeneratingSlideIndex === index ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Sparkles className="w-3 h-3" />
                              )}
                              {regeneratingSlideIndex === index ? 'Generálás...' : 'Kép újragenerálása (5 kredit)'}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-6">
              <label className="glass-label">
                {slides && slides.length > 0
                  ? "Leírás / Caption"
                  : "Szövegtörzs"}
              </label>
              <textarea
                value={content}
                onChange={(e) => {
                  setContent(e.target.value);
                }}
                className="w-full h-[300px] p-4 bg-muted/50 border border-border rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none resize-none font-medium custom-scrollbar"
                placeholder="Tartalom szerkesztése (Markdown támogatott)..."
              />
            </div>
            
            {/* Chat Modal for History */}
            {chatItem && (
              <ChatModal
                isOpen={!!chatItem}
                onClose={() => setChatItem(null)}
                postContent={chatItem.content}
                onUpdateContent={(newContent) => {
                  setContent(newContent);
                  setChatItem({ content: newContent });
                }}
              />
            )}

            {/* Main Image Editor */}
            {(!slides || slides.length === 0) && (
              <div className="space-y-6">
                <label className="glass-label">
                  Borítókép
                </label>
                <div className="aspect-video bg-muted rounded-2xl overflow-hidden border-2 border-dashed border-border relative group">
                  {image ? (
                    <img
                      src={image}
                      alt="Cover"
                      className="w-full h-full object-cover cursor-zoom-in"
                      referrerPolicy="no-referrer"
                      onClick={() => setEnlargedImage(image)}
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground gap-2">
                      <ImageIcon className="w-8 h-8 opacity-20" />
                      <span className="text-[10px] font-bold uppercase tracking-widest opacity-30">
                        Nincs borítókép
                      </span>
                    </div>
                  )}
                  {isGenerating && (
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
                      <Loader2 className="w-8 h-8 text-primary animate-spin" />
                      <p className="text-sm font-bold text-primary animate-pulse">
                        {generationStep || "Új kép generálása..."}
                      </p>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => setImage(null)}
                      className="p-2 bg-background rounded-full hover:bg-muted transition-all active:scale-95"
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                      Kép prompt
                    </label>
                    <textarea
                      placeholder="Írd le a képet az AI-nak..."
                      value={imagePrompt}
                      onChange={(e) => setImagePrompt(e.target.value)}
                      className="glass-input w-full text-[10px] h-16 resize-none shadow-sm"
                    />
                  </div>

                  <button
                    onClick={async () => {
                      if (!profileData || profileData.credits < 5) {
                        toast.error(
                          "Nincs elég kredited a kép újragenerálásához!",
                        );
                        return;
                      }
                      setIsGenerating(true);
                      setGenerationStep("Kép újragenerálása...");
                      try {
                        const url = await generateAIImage(
                          imagePrompt || "Professional social media image",
                          "16:9",
                        );
                        if (url) {
                          setImage(url);
                          if (auth.currentUser) {
                            // Use deductCredits instead of direct increment
                            const costResult = {
                              total_cost: 5,
                              base_cost: 0,
                              additional_cost: 0,
                              regeneration_cost: 5,
                              breakdown: [{ item: "Borítókép újragenerálás", credits: 5 }]
                            };

                            const deduction = await deductCredits(auth.currentUser.uid, costResult, {
                              description: `Borítókép újragenerálás`,
                              platform: platform,
                              thumbnail: url
                            });

                            if (!deduction.success) {
                              toast.error(deduction.message === "Insufficient credits" ? "Nincs elég kredited a kép újragenerálásához!" : deduction.message);
                              return;
                            }

                            toast.success(
                              "Kép újragenerálva! Levonva: 5 kredit.",
                            );
                          }
                        }
                      } catch (e) {
                        toast.error("Hiba a kép generálása közben.");
                      } finally {
                        setIsGenerating(false);
                        setGenerationStep(null);
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 bg-primary/10 text-primary hover:bg-primary/20 rounded-xl text-xs font-bold transition-all active:scale-95"
                  >
                    <Sparkles className="w-4 h-4" />
                    Újragenerálás (5 kredit)
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-6 border-t border-border">
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl font-bold text-muted-foreground hover:bg-muted transition-colors"
              >
                Mégse
              </button>
              <button
                onClick={() => onSave()}
                disabled={isSaving || !content.trim()}
                className="glass-btn-primary px-6 py-2.5 flex items-center gap-2 disabled:opacity-50"
              >
                {isSaving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4" />
                )}
                Mentés
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>,
    document.body,
  );
}


function ApprovalModal({
  isOpen,
  onClose,
  onConfirm,
  mode,
  setMode,
  scheduledDate,
  setScheduledDate,
  isSaving,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  mode: "now" | "scheduled";
  setMode: (mode: "now" | "scheduled") => void;
  scheduledDate: string;
  setScheduledDate: (date: string) => void;
  isSaving: boolean;
}) {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
      />
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-md bg-card border border-border rounded-[32px] shadow-2xl overflow-hidden"
      >
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center shadow-inner">
                <CheckCircle className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-foreground tracking-tight">
                  Jóváhagyás
                </h3>
                <p className="text-sm text-muted-foreground font-medium">
                  Válaszd ki a közzététel módját
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted rounded-xl transition-colors"
            >
              <X className="w-6 h-6 text-muted-foreground" />
            </button>
          </div>

          <div className="space-y-8">
            {/* Toggle Switch */}
            <div className="bg-muted/50 p-2 rounded-2xl border border-border flex items-center gap-2">
              <button
                onClick={() => setMode("now")}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${mode === "now" ? "bg-card shadow-md text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                Azonnal
              </button>
              <button
                onClick={() => setMode("scheduled")}
                className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all ${mode === "scheduled" ? "bg-card shadow-md text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                Időzítve
              </button>
            </div>

            {mode === "scheduled" && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                className="space-y-4 overflow-hidden"
              >
                <div className="space-y-2">
                  <label className="text-xs font-black text-muted-foreground uppercase tracking-widest ml-1">
                    Időzítés dátuma és ideje
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Calendar className="w-5 h-5 text-primary" />
                    </div>
                    <input
                      type="datetime-local"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full bg-muted/50 border border-border rounded-2xl py-4 pl-12 pr-4 text-foreground font-bold focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                    />
                  </div>
                </div>
                <div className="bg-primary/5 p-4 rounded-2xl border border-primary/10 flex items-start gap-3">
                  <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-xs text-primary/80 font-medium leading-relaxed">
                    A tartalom automatikusan közzétételre kerül a megadott
                    időpontban.
                  </p>
                </div>
              </motion.div>
            )}

            <div className="flex gap-3 pt-4">
              <button
                onClick={onClose}
                className="flex-1 py-4 rounded-2xl font-bold text-muted-foreground hover:bg-muted transition-colors"
              >
                Mégse
              </button>
              <button
                onClick={onConfirm}
                disabled={isSaving}
                className="flex-[2] bg-primary hover:bg-primary/90 disabled:bg-muted disabled:text-muted-foreground text-primary-foreground font-black py-4 rounded-2xl shadow-sm shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2"
              >
                {isSaving ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    <span>{mode === "now" ? "Közzététel" : "Időzítés"}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
