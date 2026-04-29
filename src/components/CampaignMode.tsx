import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import { InteractiveHelp } from "./InteractiveHelp";
import {
  Calendar,
  Target,
  Users,
  MessageSquare,
  CheckCircle,
  Facebook,
  Instagram,
  Linkedin,
  Globe,
  Wand2,
  ChevronRight,
  Sparkles,
  Loader2,
  RefreshCw,
  AlertCircle,
  BarChart3,
  Hash,
  Save,
  Edit3,
  X,
  Clock,
  Award,
  LayoutTemplate,
  Image,
  Upload,
  Trash2,
  FileText,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StyleProfile, Platform, BrandKit } from "../types";
import { syncCalendarSummary } from "../utils/calendarSummary";
import { getSystemIntelligence } from "../utils/intelligenceService";
import {
  CampaignTemplate,
  CampaignType,
  LifecycleStage,
  RelationshipToBrand,
  OfferType,
} from "../types/campaign";
import { auth, db, storage } from "../firebase/firebase";
import { useAuth } from "../hooks/useAuth";
import {
  doc,
  updateDoc,
  increment,
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs,
  limit,
  arrayUnion,
} from "firebase/firestore";
import {
  handleFirestoreError,
  OperationType,
} from "../utils/firestoreErrorHandler";
import { checkAndAwardBadges } from "../utils/badgeEvaluator";
import { resizeImage, uploadImageToStorage } from "../utils/imageUtils";
import DOMPurify from "dompurify";
import toast from "react-hot-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { useTheme } from "next-themes";
import { marked } from "marked";
import { validateAndParseCampaignResponse, generateWithValidationRetry } from "../utils/aiResponseValidator";
import { useCampaignStore, CampaignPlan } from "../store/campaignStore";
import { ChatModal } from "./ChatModal";
import { generateAIText, callAIBackend } from "../utils/aiUtils";
import { calculateCredits, reserveCredits, finalizeCredits, rollbackCredits, CreditCostResult, deductCredits } from "../utils/creditManager";
import { ExternalServices } from "../services/externalServices";

interface CampaignModeProps {
  styleProfile: StyleProfile;
  brandKits: BrandKit[];
  activeBrandKitId: string | null;
  onBrandKitChange: (id: string) => void;
  generateAIImage: (
    prompt: string,
    aspectRatio?: string,
  ) => Promise<string | null>;
  setIsGenerating: (isGenerating: boolean) => void;
  setGenerationStep: (step: string | null) => void;
  generationStep: string | null;
  isGenerating: boolean;
  profileData: any;
  uploadedFiles?: { data: string; mimeType: string; name: string }[];
  fileAnalysis?: string;
}


import { ImageModal } from "./ImageModal";
import { BrandProfileSelectorModal } from "./BrandProfileSelectorModal";

export function CampaignMode({
  styleProfile,
  brandKits,
  activeBrandKitId,
  onBrandKitChange,
  generateAIImage,
  setIsGenerating,
  setGenerationStep,
  generationStep,
  isGenerating,
  profileData,
  uploadedFiles = [],
  fileAnalysis = "",
}: CampaignModeProps) {
  const [isBrandSelectorOpen, setIsBrandSelectorOpen] = useState(false);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const activeBrandKit = brandKits.find((kit) => kit.id === activeBrandKitId);
  console.log("Active Brand Kit ID:", activeBrandKitId);
  console.log("Brand Kits:", brandKits);
  console.log("Active Brand Kit:", activeBrandKit);
  const brandColor = activeBrandKit?.color;
  const { theme } = useTheme();
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [campaignStartDate, setCampaignStartDate] = useState(() => {
    const now = new Date();
    now.setHours(now.getHours() + 1);
    now.setMinutes(0);
    return now.toISOString().slice(0, 16);
  });
  const [isScheduling, setIsScheduling] = useState(false);
  const [schedulingPostIdx, setSchedulingPostIdx] = useState<number | null>(
    null,
  );
  const [individualScheduleDate, setIndividualScheduleDate] = useState<string>(
    () => {
      const now = new Date();
      now.setHours(now.getHours() + 1);
      now.setMinutes(0);
      return now.toISOString().slice(0, 16);
    },
  );
  const [isIndividualScheduling, setIsIndividualScheduling] = useState(false);
  const [researchData, setResearchData] = useState<string>("");
  const [researchSources, setResearchSources] = useState<string[]>([]);

  const handleMagicFill = async () => {
    setIsGenerating(true);
    setGenerationStep("AI kitöltés folyamatban...");
    try {
      const prompt = `
        Te egy professzionális marketing tanácsadó vagy a SmartPhases Stúdiónál. 
        A feladatod, hogy egy közösségi média kampány tervező űrlaphoz generálj kreatív és átgondolt adatokat.
        
        Márka: ${activeBrandKit?.name || "Ismeretlen"}
        Iparág: ${activeBrandKit?.industry || "Általános"}
        
        KÉRLEK GENERÁLJ ADATOKAT EGY ÚJ KAMPÁNYHOZ.
        A válaszod SZIGORÚAN egy JSON objektum legyen, az alábbi kulcsokkal:
        - name: A kampány neve/témája (pl. "Nyári Megújulás 2024")
        - goal: A kampány fő üzleti célja
        - audience: { description: "Részletes célközönség meghatározás (demográfia, érdeklődés)" }
        - type: Egy a következők közül: brand_awareness, product_launch, promotion, lead_gen, education, trust, engagement, retention, winback
        - platforms: { facebook: boolean, instagram: boolean, linkedin: boolean, wordpress: boolean } (válassz legalább kettőt)
        - duration: "1_week" | "2_weeks" | "1_month"
        - imageSource: "ai" | "library" (preferáld az 'ai'-t)
        
        A kampány legyen szakmailag hiteles, kreatív és a márkához illő. A nyelv kizárólag MAGYAR.
      `;

      const response = await generateAIText(prompt);
      const cleaned = response.replace(/```json|```/g, "").trim();
      const data = JSON.parse(cleaned);

      setCampaignData({
        name: data.name || "",
        goal: data.goal || "",
        audience: {
          ...campaignData.audience,
          description: data.audience?.description || ""
        },
        type: data.type || "brand_awareness"
      });
      
      if (data.platforms) {
        const newPlatforms = { ...platforms };
        Object.entries(data.platforms).forEach(([platform, isSelected]) => {
          if (isSelected) {
            const isConnected = activeBrandKit?.[`${platform === "instagram" ? "ig" : platform === "linkedin" ? "li" : platform === "facebook" ? "fb" : "wp"}Connected` as keyof BrandKit];
            if (isConnected) {
              const platformKey = platform as Platform;
              newPlatforms[platformKey] = true;
            }
          }
        });
        setPlatforms(newPlatforms);
      }

      if (data.duration) {
        setDuration(data.duration);
      }

      if (data.imageSource) {
        setImageSource(data.imageSource);
      }
      
      toast.success("Adatok automatikusan kitöltve!");
      setIsGenerating(false);
      setGenerationStep(null);
      
    } catch (error: any) {
      console.error("Magic fill error:", error);
      toast.error("Hiba az AI kitöltés során: " + (error.message || "Ismeretlen hiba"));
      setIsGenerating(false);
      setGenerationStep(null);
    }
  };
  const [chatItem, setChatItem] = useState<{ content: string } | null>(null);
  const [regeneratingSlideIdx, setRegeneratingSlideIdx] = useState<number | null>(null);
  const [campaignTemplates, setCampaignTemplates] = useState<
    CampaignTemplate[]
  >([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null,
  );

  const DEFAULT_TEMPLATES: Partial<CampaignTemplate>[] = [
    {
      id: "default-1",
      name: "Márkaépítő (Brand Awareness)",
      type: "brand_awareness",
      lifecycle_stage: "awareness",
      goal: "A márka ismertségének növelése és a célközönség edukálása.",
      kpis: ["Elérés", "Megtekintések", "Követők száma"],
      brand: {
        name: "",
        industry: "",
        positioning: "",
        values: [],
        tone_of_voice: "Inspiráló, edukatív",
      },
      audience: {
        segment_name: "Hideg közönség",
        description: "Akik még nem ismerik a márkát",
        relationship_to_brand: "cold",
        pain_points: [],
        desires: [],
        objections: [],
      },
      offer: {
        name: "Ingyenes érték",
        description: "Hasznos tartalom, tippek",
        offer_type: "info_product",
        promise: "",
        key_benefits: [],
        proof_points: [],
      },
      messaging: {
        big_idea: "Miért létezünk?",
        primary_message: "A mi megoldásunk a te problémádra.",
        secondary_messages: [],
        cta: "Kövess minket!",
      },
    },
    {
      id: "default-2",
      name: "Termékbevezető (Product Launch)",
      type: "product_launch",
      lifecycle_stage: "consideration",
      goal: "Új termék sikeres bevezetése a piacra és az első eladások generálása.",
      kpis: ["Kattintások", "Kosárba rakás", "Vásárlások"],
      brand: {
        name: "",
        industry: "",
        positioning: "",
        values: [],
        tone_of_voice: "Lelkes, meggyőző",
      },
      audience: {
        segment_name: "Meleg közönség",
        description: "Meglévő követők és érdeklődők",
        relationship_to_brand: "warm",
        pain_points: [],
        desires: [],
        objections: [],
      },
      offer: {
        name: "Új termék",
        description: "Az új termékünk bemutatása",
        offer_type: "product",
        promise: "",
        key_benefits: [],
        proof_points: [],
      },
      messaging: {
        big_idea: "Végre itt van!",
        primary_message: "Ismerd meg a legújabb termékünket.",
        secondary_messages: [],
        cta: "Vásárolj most!",
      },
    },
    {
      id: "default-3",
      name: "Promóciós / Akciós (Promotion)",
      type: "promotion",
      lifecycle_stage: "conversion",
      goal: "Rövid távú eladások maximalizálása egy különleges ajánlattal.",
      kpis: ["Vásárlások", "Bevétel", "ROAS"],
      brand: {
        name: "",
        industry: "",
        positioning: "",
        values: [],
        tone_of_voice: "Sürgető, izgalmas",
      },
      audience: {
        segment_name: "Vásárlásra kész",
        description: "Akik már ismernek és fontolgatják a vásárlást",
        relationship_to_brand: "warm",
        pain_points: [],
        desires: [],
        objections: [],
      },
      offer: {
        name: "Akciós ajánlat",
        description: "Időszakos kedvezmény",
        offer_type: "discount",
        promise: "",
        key_benefits: [],
        proof_points: [],
      },
      messaging: {
        big_idea: "Ne maradj le!",
        primary_message: "Csak most, korlátozott ideig.",
        secondary_messages: [],
        cta: "Kattints és spórolj!",
      },
    },
    {
      id: "default-4",
      name: "Lead-generáló (Lead Gen)",
      type: "lead_gen",
      lifecycle_stage: "consideration",
      goal: "Potenciális érdeklődők (leadek) gyűjtése egy ingyenes ajánlatért cserébe.",
      kpis: ["Feliratkozók száma", "Konverziós arány", "CPL (Cost Per Lead)"],
      brand: {
        name: "",
        industry: "",
        positioning: "",
        values: [],
        tone_of_voice: "Szakmai, segítőkész",
      },
      audience: {
        segment_name: "Problématudatos közönség",
        description: "Akik megoldást keresnek egy specifikus problémára",
        relationship_to_brand: "cold",
        pain_points: [],
        desires: [],
        objections: [],
      },
      offer: {
        name: "Lead Magnet",
        description: "Ingyenes e-könyv, webinárium vagy sablon",
        offer_type: "info_product",
        promise: "",
        key_benefits: [],
        proof_points: [],
      },
      messaging: {
        big_idea: "Oldd meg a problémád ingyen!",
        primary_message: "Töltsd le az ingyenes anyagunkat.",
        secondary_messages: [],
        cta: "Töltsd le most!",
      },
    },
    {
      id: "default-5",
      name: "Edukációs / Szakértői (Education)",
      type: "education",
      lifecycle_stage: "awareness",
      goal: "Szakértői státusz építése és a célközönség oktatása.",
      kpis: ["Megtekintések", "Mentések száma", "Megosztások"],
      brand: {
        name: "",
        industry: "",
        positioning: "",
        values: [],
        tone_of_voice: "Oktató, hiteles",
      },
      audience: {
        segment_name: "Tanulni vágyók",
        description: "Akik szeretnének többet tudni az iparágról",
        relationship_to_brand: "cold",
        pain_points: [],
        desires: [],
        objections: [],
      },
      offer: {
        name: "Tudásanyag",
        description: "Hasznos tippek, trükkök, útmutatók",
        offer_type: "info_product",
        promise: "",
        key_benefits: [],
        proof_points: [],
      },
      messaging: {
        big_idea: "Tudás hatalom",
        primary_message: "Tanulj tőlünk és fejlődj.",
        secondary_messages: [],
        cta: "Olvasd el a teljes cikket!",
      },
    },
    {
      id: "default-6",
      name: "Bizalomépítő (Trust)",
      type: "trust",
      lifecycle_stage: "consideration",
      goal: "A márka iránti bizalom növelése társadalmi bizonyítékok (social proof) bemutatásával.",
      kpis: ["Elköteleződés", "Kattintások", "Pozitív kommentek"],
      brand: {
        name: "",
        industry: "",
        positioning: "",
        values: [],
        tone_of_voice: "Őszinte, emberi",
      },
      audience: {
        segment_name: "Kételkedők",
        description:
          "Akik már ismerik a márkát, de még nem bíznak benne eléggé",
        relationship_to_brand: "warm",
        pain_points: [],
        desires: [],
        objections: [],
      },
      offer: {
        name: "Esettanulmányok",
        description: "Sikersztorik, ügyfélvélemények",
        offer_type: "service",
        promise: "",
        key_benefits: [],
        proof_points: [],
      },
      messaging: {
        big_idea: "Mások már megbíztak bennünk",
        primary_message: "Nézd meg, hogyan segítettünk másoknak.",
        secondary_messages: [],
        cta: "Nézd meg az esettanulmányt!",
      },
    },
    {
      id: "default-7",
      name: "Elköteleződés (Engagement)",
      type: "engagement",
      lifecycle_stage: "retention",
      goal: "Aktivizálni a meglévő követőket és növelni az interakciók számát.",
      kpis: ["Kommentek", "Megosztások", "Reakciók"],
      brand: {
        name: "",
        industry: "",
        positioning: "",
        values: [],
        tone_of_voice: "Közvetlen, kérdező",
      },
      audience: {
        segment_name: "Meglévő követők",
        description: "Akik követik az oldalt, de passzívak",
        relationship_to_brand: "warm",
        pain_points: [],
        desires: [],
        objections: [],
      },
      offer: {
        name: "Közösségi élmény",
        description: "Kérdések, szavazások, játékok",
        offer_type: "info_product",
        promise: "",
        key_benefits: [],
        proof_points: [],
      },
      messaging: {
        big_idea: "A te véleményed számít!",
        primary_message: "Mondd el, mit gondolsz.",
        secondary_messages: [],
        cta: "Írd meg kommentben!",
      },
    },
    {
      id: "default-8",
      name: "Megtartó (Retention)",
      type: "retention",
      lifecycle_stage: "retention",
      goal: "A meglévő vásárlók lojalitásának növelése és újravásárlásra ösztönzése.",
      kpis: [
        "Újravásárlási arány",
        "LTV (Customer Lifetime Value)",
        "Hűségprogram csatlakozások",
      ],
      brand: {
        name: "",
        industry: "",
        positioning: "",
        values: [],
        tone_of_voice: "Hálás, exkluzív",
      },
      audience: {
        segment_name: "Vásárlók",
        description: "Akik már legalább egyszer vásároltak",
        relationship_to_brand: "customer",
        pain_points: [],
        desires: [],
        objections: [],
      },
      offer: {
        name: "VIP Ajánlat",
        description: "Exkluzív kedvezmény vagy tartalom csak vásárlóknak",
        offer_type: "discount",
        promise: "",
        key_benefits: [],
        proof_points: [],
      },
      messaging: {
        big_idea: "Köszönjük, hogy velünk vagy!",
        primary_message: "Ezt a különleges ajánlatot csak neked készítettük.",
        secondary_messages: [],
        cta: "Váltsd be a kedvezményed!",
      },
    },
    {
      id: "default-9",
      name: "Visszanyerő (Winback)",
      type: "winback",
      lifecycle_stage: "winback",
      goal: "Inaktív vásárlók vagy feliratkozók újraaktiválása.",
      kpis: [
        "Visszatérő vásárlók",
        "Reaktivált leadek",
        "Lemorzsolódás csökkenése",
      ],
      brand: {
        name: "",
        industry: "",
        positioning: "",
        values: [],
        tone_of_voice: "Figyelmes, csábító",
      },
      audience: {
        segment_name: "Inaktívak",
        description: "Akik régen vásároltak vagy nem nyitják meg a leveleket",
        relationship_to_brand: "inactive",
        pain_points: [],
        desires: [],
        objections: [],
      },
      offer: {
        name: "Visszatérő ajánlat",
        description: "Nagyobb kedvezmény vagy ajándék",
        offer_type: "bundle",
        promise: "",
        key_benefits: [],
        proof_points: [],
      },
      messaging: {
        big_idea: "Hiányzol nekünk!",
        primary_message: "Gyere vissza, és nézd meg, mi változott.",
        secondary_messages: [],
        cta: "Nézd meg az újdonságokat!",
      },
    },
  ];

  useEffect(() => {
    const fetchTemplates = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const q = query(collection(db, `users/${user.uid}/campaignTemplates`), limit(50));
        const snapshot = await getDocs(q);
        const fetchedTemplates = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as CampaignTemplate[];
        setCampaignTemplates([
          ...(DEFAULT_TEMPLATES as CampaignTemplate[]),
          ...fetchedTemplates,
        ]);
      } catch (error) {
        console.error("Error fetching campaign templates:", error);
        setCampaignTemplates(DEFAULT_TEMPLATES as CampaignTemplate[]);
      }
    };

    fetchTemplates();
  }, [auth.currentUser]);

  const {
    campaignData,
    platforms,
    duration,
    campaignPlan,
    platformDistribution,
    editingPostIdx,
    editedPostContent,
    setCampaignData,
    setPlatforms,
    setDuration,
    setCampaignPlan,
    setPlatformDistribution,
    setEditingPostIdx,
    setEditedPostContent,
    editedPostSlides,
    setEditedPostSlides,
    imageSource,
    setImageSource,
    campaignImages,
    setCampaignImages,
    updatePlatformDistribution,
    togglePlatform,
    wantsResearch,
    setWantsResearch,
  } = useCampaignStore();

  // Pre-seed campaign data from active brand kit to ensure brand consistency
  useEffect(() => {
    if (activeBrandKit && (!campaignData.brand?.name || campaignData.brand.name === "")) {
      // Small delay to ensure store is ready if needed, though usually fine
      setCampaignData({
        brand: {
          ...campaignData.brand,
          name: activeBrandKit.name || "",
          tone_of_voice: activeBrandKit.tone || "",
        },
        audience: {
          ...campaignData.audience,
          description: activeBrandKit.targetAudience || campaignData.audience?.description || "",
        }
      });
    }
  }, [activeBrandKitId, activeBrandKit]);

  const handleReportErrorFromCampaign = (idx: number) => {
    if (!campaignPlan) return;
    const post = campaignPlan.posts[idx];
    const postData = {
      id: post.id || `campaign_${campaignPlan.campaignId || "draft"}_${idx}`,
      userId: auth.currentUser?.uid,
      brandKitId: activeBrandKitId,
      title: post.topic,
      platform: post.platform,
      content: post.content,
    };
    navigate("/support", { state: { newTicketForPost: postData } });
  };

  const [isWarningModalOpen, setIsWarningModalOpen] = useState(false);
  const [warningPlatform, setWarningPlatform] = useState<Platform | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 5;

  const updateNestedState = (path: string[], value: any) => {
    const newState = { ...campaignData };
    let current: any = newState;
    for (let i = 0; i < path.length - 1; i++) {
      if (!current[path[i]]) current[path[i]] = {};
      current = current[path[i]];
    }
    current[path[path.length - 1]] = value;
    setCampaignData(newState);
  };

  const getNestedValue = (path: string[]) => {
    let current: any = campaignData;
    for (let i = 0; i < path.length; i++) {
      if (!current) return "";
      current = current[path[i]];
    }
    return current || "";
  };

  const handlePlatformClick = (platformId: Platform) => {
    const isConnected =
      activeBrandKit?.[
        `${platformId === "instagram" ? "ig" : platformId === "linkedin" ? "li" : platformId === "facebook" ? "fb" : "wp"}Connected` as keyof BrandKit
      ];
    const isSelected = platforms[platformId];

    console.log(
      `Platform click: ${platformId}, isConnected: ${isConnected}, isSelected: ${isSelected}`,
    );

    // If it's not connected and not currently selected, prevent selection and show warning.
    if (!isConnected && !isSelected) {
      console.log(`Preventing selection for ${platformId}`);
      setWarningPlatform(platformId);
      setIsWarningModalOpen(true);
      return;
    }
    togglePlatform(platformId);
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

  const sectionBgColor = brandColor
    ? theme === "dark"
      ? getComplementaryColor(brandColor)
      : brandColor
    : undefined;

  const sectionTextColor = sectionBgColor
    ? getContrastColor(sectionBgColor)
    : undefined;

  const handleDistributionChange = (platform: Platform, delta: number) => {
    if (!campaignPlan) return;
    updatePlatformDistribution(platform, delta, campaignPlan.posts.length);
  };

  const handleRegenerateCampaign = async () => {
    if (!campaignPlan) return;

    const totalRequested = Object.values(platformDistribution).reduce(
      (a: number, b: number) => a + b,
      0,
    );
    if (totalRequested !== campaignPlan.posts.length) {
      toast.error(
        `A posztok összessége (${totalRequested}) meg kell egyezzen az eredeti mennyiséggel (${campaignPlan.posts.length})!`,
      );
      return;
    }

    const user = auth.currentUser;
    if (!user) return;

    const costResult = calculateCredits({
      platform: "multiple",
      postTypeId: "campaign",
      formData: campaignData,
      isRegeneration: true,
      regenerationType: "campaign_full",
    });

    setIsGenerating(true);
    setGenerationStep("Kreditek lefoglalása...");

    let reservationId: string | undefined;

    try {
      const reserveResult = await reserveCredits(user.uid, costResult, {
        description: "Kampány újratervezése (folyamatban)",
        platform: "campaign"
      });

      if (!reserveResult.success || !reserveResult.reservationId) {
        toast.error(reserveResult.message);
        setIsGenerating(false);
        setGenerationStep(null);
        return;
      }
      reservationId = reserveResult.reservationId;

      setGenerationStep("Kampány újratervezése...");
      const distributionStr = Object.entries(platformDistribution)
        .filter(([_, count]: [string, any]) => (count as number) > 0)
        .map(
          ([platform, count]: [string, any]) =>
            `${count as number} db ${platform} poszt`,
        )
        .join(", ");

      const templateDataStr = `\nKIVÁLASZTOTT KAMPÁNY SABLON ADATOK:\n${JSON.stringify(campaignData, null, 2)}\nEzeket az adatokat használd fel a kampányterv és a posztok generálásához!`;

      const prompt = `
        Te egy SmartPhases Stúdió nevű ügynökség professzionális social media és tartalommarketing szakértője vagy.
        A feladatod, hogy a megadott bemeneti paraméterek alapján egy átfogó, rugalmas és minden problémára megoldást adó kampánytervet készíts.
        
        Készíts egy részletes kampánytervet a következő paraméterek alapján:
        - Összesen ${campaignPlan.posts.length} posztot generálj, egyenletesen elosztva a kiválasztott időtartamra.
        - A posztok eloszlása a platformok között: ${distributionStr}

        TÉMA: ${campaignData.name}
        CÉLKÖZÖNSÉG: ${campaignData.audience?.description}
        IDŐTARTAM: ${duration === "1_week" ? "1 hét" : duration === "2_weeks" ? "2 hét" : "1 hónap"}
        CÉLOK: ${campaignData.goal}
        HANGNEM: ${campaignData.brand?.tone_of_voice}
        KAMPÁNY FÓKUSZ: ${campaignData.type}
        ${researchData ? `\nKUTATÁSI ADATOK (INTERNETES FORRÁSBÓL):\n${researchData}` : ""}
        ${fileAnalysis ? `\nFELTÖLTÖTT FÁJLOK TARTALMA (FORRÁS):\n${fileAnalysis}` : ""}
        ${templateDataStr}

        STÍLUSPROFIL:
        - Hangnem: ${styleProfile.tone}
        - Megszólítás: ${styleProfile.address}
        - Kerülendő szavak: ${styleProfile.forbiddenWords}
        ${styleProfile.executiveSummary ? `- Összefoglaló: ${styleProfile.executiveSummary}` : ""}
        ${styleProfile.combinedDescription ? `- Részletes stílus: ${styleProfile.combinedDescription}` : ""}
        ${styleProfile.structuralGuidelines ? `- Strukturális irányelvek: ${styleProfile.structuralGuidelines}` : ""}
        ${styleProfile.linguisticGuidelines ? `- Nyelvi irányelvek: ${styleProfile.linguisticGuidelines}` : ""}
        ${styleProfile.brandGuidelines ? `- Brand irányelvek: ${styleProfile.brandGuidelines}` : ""}
        ${styleProfile.customInstructions ? `- Egyedi utasítások: ${styleProfile.customInstructions}` : ""}

        PLATFORM SPECIFIKUS BEÁLLÍTÁSOK:
        (Figyelem: A beállítások értékei angolul vannak, kérlek ezeket értelemszerűen alkalmazd a magyar nyelvű posztok generálásakor. Pl. 'high' = magas/sok, 'short' = rövid, 'professional' = professzionális, stb.)
        
        Érvényes poszt típusok (kérlek ezek közül válassz a 'type' mezőhöz):
        - Facebook: Sima szöveges poszt, Képes poszt, Linkmegosztás rövid leírással, Tippos / listázós poszt, Kérdés / interakciós poszt, Ajánlat / szolgáltatás promóció
        - Instagram: Képes poszt, Carousel poszt, Story szövegterv, Reel forgatókönyv, Bio / Bemutatkozás
        - LinkedIn: Szakmai gondolat / véleményposzt, Edukatív / szakértői poszt, Karrier / toborzási poszt, Esemény / webinárium promóció, Hírlevél / cikk ajánló
        - WordPress: Blogbejegyzés, Termékleírás, Esettanulmány, Hírek / bejelentés
        
        Instagram:
        - Emoji intenzitás: ${styleProfile.igEmojiIntensity || "SmartPhases Best Practice (közepes/magas)"}
        - Hashtag stratégia: ${styleProfile.igHashtagStrategy || "SmartPhases Best Practice (10-15 releváns)"}
        - Szöveghossz: ${styleProfile.igLineLength || "SmartPhases Best Practice (közepes, figyelemfelkeltő)"}
        
        LinkedIn:
        - Hangnem: ${styleProfile.liTone || "SmartPhases Best Practice (professzionális és szakértői)"}
        - Formázás: ${styleProfile.liFormat || "SmartPhases Best Practice (listák és bekezdések)"}
        - Szöveghossz: ${styleProfile.liLength || "SmartPhases Best Practice (hosszabb, mélyebb tartalom)"}
        
        Facebook:
        - Hangnem: ${styleProfile.fbTone || "SmartPhases Best Practice (közvetlen és közösségi)"}
        - Emoji használat: ${styleProfile.fbEmojis || "SmartPhases Best Practice (mérsékelt)"}
        - Interakció ösztönzés: ${styleProfile.fbEngagement || "SmartPhases Best Practice (kérdés vagy CTA)"}
        
        WordPress:
        - Stílus: ${styleProfile.wpStyle || "SmartPhases Best Practice (informatív blog)"}
        - SEO fókusz: ${styleProfile.wpSeo || "SmartPhases Best Practice (erős kulcsszóhasználat)"}
        - Bekezdés hossza: ${styleProfile.wpParagraphLength || "SmartPhases Best Practice (rövid, olvasható bekezdések)"}

        FONTOS IRÁNYELVEK A GENERÁLÁSHOZ:
        1. BRAND KONZISZTENCIÁ: Szigorúan tartsd magad a STÍLUSPROFIL-ban megadott hangnemhez és brand irányelvekhez.
        2. PLATFORM-SPECIFIKUS LOGIKA: Minden posztnál a platformjára jellemző legjobb gyakorlatokat alkalmazd a PLATFORM SPECIFIKUS BEÁLLÍTÁSOK szerint.
        3. VÁLTOZATOSSÁG: A kampány posztjai legyenek változatosak, ne ismételd önmagad.

        A kimenetet SZIGORÚAN JSON formátumban add vissza, az alábbi struktúrában:
        {
          "title": "A kampány hangzatos címe",
          "summary": "A kampány rövid, átfogó leírása",
          "posts": [
            {
              "platform": "facebook" | "instagram" | "linkedin" | "wordpress",
              "type": "A poszt típusa (pl. 'Sima szöveges poszt', 'Képes poszt', 'Szakmai gondolat / véleményposzt', 'Blogbejegyzés' stb.)",
              "date": "Nap 1",
              "topic": "A poszt témája",
              "content": "A poszt teljes szövege. KÖTELEZŐEN alkalmazd a fenti PLATFORM SPECIFIKUS BEÁLLÍTÁSOKAT az adott platformra vonatkozóan!",
              "imagePrompt": "Részletes angol nyelvű prompt a poszthoz tartozó kép generálásához (opcionális)"
            }
          ]
        }

        Fontos: 
        - KRITIKUS: Minden egyes posztnál SZIGORÚAN vedd figyelembe a poszt platformjához tartozó 'PLATFORM SPECIFIKUS BEÁLLÍTÁSOK'-at! Ha egy poszt 'linkedin' platformra készül, akkor a LinkedIn beállításokat kell alkalmazni rá. Ha 'instagram', akkor az Instagram beállításokat. Ezt minden egyes posztnál külön ellenőrizd!
      `;

      setGenerationStep("AI válasz feldolgozása...");
      const result = await callAIBackend({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          systemInstruction:
            "Te egy SmartPhases Stúdió nevű ügynökség professzionális social media és tartalommarketing szakértője vagy. A feladatod, hogy a megadott paraméterek alapján egy teljes kampánytervet és posztokat generálj. A kimenetnek szigorúan követnie kell a választott platformok elvárásait. Válaszolj tiszta JSON formátumban.",
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              title: { type: "STRING" },
              summary: { type: "STRING" },
              posts: {
                type: "ARRAY",
                items: {
                  type: "OBJECT",
                  properties: {
                    platform: {
                      type: "STRING",
                      enum: ["facebook", "instagram", "linkedin", "wordpress"],
                    },
                    type: {
                      type: "STRING",
                      description:
                        "A poszt típusa (pl. 'Sima szöveges poszt', 'Képes poszt', 'Szakmai gondolat / véleményposzt', 'Blogbejegyzés' stb.)",
                    },
                    date: { type: "STRING" },
                    topic: { type: "STRING" },
                    content: { type: "STRING" },
                    imagePrompt: { type: "STRING" },
                  },
                  required: [
                    "platform",
                    "type",
                    "date",
                    "topic",
                    "content",
                    "imagePrompt",
                  ],
                },
              },
            },
            required: ["title", "summary", "posts"],
          },
        },
      });

      if (!result.data.text) throw new Error("Nem sikerült generálni a kampányt.");

      const parsedPlan = validateAndParseCampaignResponse(result.data.text);

      setGenerationStep("Képek generálása a posztokhoz...");
      // Generate images for the new posts sequentially
      const postsWithImages = [];
      let completedImages = 0;
      const postsToGenerate = parsedPlan.posts.filter((p) => p.imagePrompt);
      const totalImages = postsToGenerate.length;

      for (const post of parsedPlan.posts) {
        if (post.imagePrompt) {
          try {
            if (totalImages > 0) {
              setGenerationStep(
                `Képek generálása (${completedImages + 1}/${totalImages})...`,
              );
            }
            const imageUrl = await generateAIImage(post.imagePrompt, "16:9");
            postsWithImages.push({ ...post, imageUrl });
            completedImages++;
          } catch (e) {
            console.error(
              `Failed to generate image for post: ${post.topic}`,
              e,
            );
            postsWithImages.push(post);
            completedImages++;
          }
        } else {
          postsWithImages.push(post);
        }
      }

      const formattedPosts = await Promise.all(
        postsWithImages.map(async (post) => ({
          ...post,
          content: await marked.parse(post.content),
        })),
      );

      setCampaignPlan({
        ...parsedPlan,
        posts: formattedPosts,
      });

      if (auth.currentUser && reservationId) {
        await finalizeCredits(auth.currentUser.uid, reservationId);
        toast.success(`Kampány sikeresen újratervezve!`);
      }
    } catch (error: any) {
      console.error("Campaign regeneration error:", error);
      if (reservationId && auth.currentUser) {
        await rollbackCredits(auth.currentUser.uid, reservationId, error.message || "Ismeretlen hiba");
      }
      toast.error("Hiba történt a kampány újragenerálása során.");
    } finally {
      setIsGenerating(false);
      setGenerationStep(null);
    }
  };

  const handleIndividualSchedule = async () => {
    if (
      schedulingPostIdx === null ||
      !campaignPlan ||
      !auth.currentUser ||
      !activeBrandKitId
    )
      return;

    setIsIndividualScheduling(true);
    try {
      const post = campaignPlan.posts[schedulingPostIdx];
      const campaignId = campaignPlan.campaignId;

      if (!campaignId) {
        toast.error("Nem található kampány azonosító.");
        return;
      }

      const path = `users/${auth.currentUser.uid}/brandKits/${activeBrandKitId}/${post.platform}`;
      const q = query(
        collection(db, path),
        where("campaignId", "==", campaignId),
        where("formData.date", "==", post.date),
        where("topic", "==", post.topic),
      );

      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        toast.error("Nem található a poszt az adatbázisban.");
        return;
      }

      const docSnap = snapshot.docs[0];
      await updateDoc(docSnap.ref, {
        status: "scheduled",
        scheduledAt: individualScheduleDate,
        updatedAt: new Date().toISOString(),
      });

      toast.success("Poszt sikeresen időzítve!");
      setSchedulingPostIdx(null);
    } catch (error) {
      console.error("Error scheduling individual post:", error);
      toast.error("Hiba történt az időzítés során.");
    } finally {
      setIsIndividualScheduling(false);
    }
  };

  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    if (editingPostIdx !== null) {
      setIsDirty(false);
    }
  }, [editingPostIdx]);

  const handleEditModalClose = () => {
    if (isDirty) {
      if (window.confirm("Vannak nem mentett változtatásaid. Biztosan kilépsz?")) {
        setEditingPostIdx(null);
      }
    } else {
      setEditingPostIdx(null);
    }
  };

  const handleSaveCampaign = async () => {
    if (!campaignPlan || !auth.currentUser || !activeBrandKitId) return;

    setIsGenerating(true);
    setGenerationStep("Kampány jóváhagyása...");
    try {
      const campaignId = campaignPlan.campaignId;
      if (!campaignId) {
        toast.error("Nem található kampány azonosító.");
        return;
      }

      const platforms: Platform[] = [
        "facebook",
        "instagram",
        "linkedin",
        "wordpress",
      ];
      const batchRequests = [];

      for (const platform of platforms) {
        const path = `users/${auth.currentUser.uid}/brandKits/${activeBrandKitId}/${platform}`;
        const q = query(
          collection(db, path),
          where("campaignId", "==", campaignId),
        );
        const snapshot = await getDocs(q);

        snapshot.docs.forEach((docSnap) => {
          const postInState = campaignPlan.posts.find(p => p.id === docSnap.id);
          const updateData: any = {
            status: "approved",
            updatedAt: new Date().toISOString(),
          };
          
          if (postInState) {
            updateData.content = postInState.content;
            if (postInState.slides) updateData.slides = postInState.slides;
            if (postInState.imageUrl) updateData.image = postInState.imageUrl;
          }
          
          batchRequests.push(updateDoc(docSnap.ref, updateData));
        });
      }

      if (batchRequests.length === 0) {
        toast.error("Nem találhatók menthető posztok.");
        return;
      }

      await Promise.all(batchRequests);
      toast.success("Kampány sikeresen jóváhagyva és mentve!");
    } catch (error) {
      console.error("Error saving campaign:", error);
      toast.error("Hiba történt a kampány mentése során.");
    } finally {
      setIsGenerating(false);
      setGenerationStep(null);
    }
  };

  const handleScheduleCampaign = async () => {
    if (!campaignPlan || !auth.currentUser || !activeBrandKitId) return;

    setIsScheduling(true);
    try {
      const startDate = new Date(campaignStartDate);
      const platforms: Platform[] = [
        "facebook",
        "instagram",
        "linkedin",
        "wordpress",
      ];
      const batchRequests = [];
      const campaignId = campaignPlan.campaignId;

      if (!campaignId) {
        toast.error("Nem található kampány azonosító.");
        return;
      }

      for (const platform of platforms) {
        const path = `users/${auth.currentUser.uid}/brandKits/${activeBrandKitId}/${platform}`;
        const q = query(
          collection(db, path),
          where("campaignId", "==", campaignId),
        );
        const snapshot = await getDocs(q);

        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          const postInState = campaignPlan.posts.find(p => p.id === docSnap.id);
          const dateStr = data.formData?.date || "";

          let scheduledAt = new Date(startDate);
          const dayMatch = dateStr.match(/Nap (\d+)/i);
          if (dayMatch) {
            const dayOffset = parseInt(dayMatch[1]) - 1;
            scheduledAt.setDate(scheduledAt.getDate() + dayOffset);
          }

          const updateData: any = {
            status: "scheduled",
            scheduledAt: scheduledAt.toISOString(),
          };

          if (postInState) {
            updateData.content = postInState.content;
            if (postInState.slides) updateData.slides = postInState.slides;
            if (postInState.imageUrl) updateData.image = postInState.imageUrl;
          }

          batchRequests.push(updateDoc(docSnap.ref, updateData));
        });
      }

      await Promise.all(batchRequests);
      toast.success("Kampány sikeresen időzítve és elmentve!");
      setIsScheduleModalOpen(false);
    } catch (error) {
      console.error("Error scheduling campaign:", error);
      toast.error("Hiba történt az időzítés során.");
    } finally {
      setIsScheduling(false);
    }
  };

  const handleRegenerateText = async (idx: number) => {
    if (!campaignPlan) return;
    const user = auth.currentUser;
    if (!user) return;

    const post = campaignPlan.posts[idx];
    const costResult = calculateCredits({
      platform: post.platform,
      postTypeId: "campaign_post",
      formData: { ...campaignData, ...post },
      isRegeneration: true,
      regenerationType: "text",
    });

    setIsGenerating(true);
    setGenerationStep("Szöveg újragenerálása...");
    let reservationId: string | undefined;

    try {
      const reserveResult = await reserveCredits(user.uid, costResult, {
        description: `Újragenerálás: ${post.topic || post.platform} (folyamatban)`,
        platform: post.platform
      });

      if (!reserveResult.success || !reserveResult.reservationId) {
        toast.error(reserveResult.message === "Insufficient credits" ? "Nincs elég kredited a szöveg újragenerálásához!" : reserveResult.message);
        setIsGenerating(false);
        setGenerationStep(null);
        return;
      }
      reservationId = reserveResult.reservationId;
      
      const idToken = await user.getIdToken(true);

      const response = await fetch("/api/refine", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          content: `Eredeti poszt téma: ${post.topic}\nKampány összefoglaló: ${campaignPlan.summary}\nKérlek írj egy új, friss verziót ehhez a poszthoz.`,
          platform: post.platform,
          style: styleProfile,
          isWordpress: post.platform === "wordpress",
          isCarousel: false,
          formData: {
            topic: post.topic,
            tone: campaignData.brand?.tone_of_voice,
            audience: campaignData.audience?.description,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Hiba az újragenerálás során");
      }

      const data = await response.json();
      let newContent = data.content;

      // If it's wordpress, the API returns JSON with title and content
      if (post.platform === "wordpress") {
        try {
          const parsed = JSON.parse(newContent);
          if (parsed.content) {
            newContent = `<h1>${parsed.title}</h1>\n${parsed.content}`;
          }
        } catch (e) {
          console.error("Failed to parse wordpress JSON response", e);
        }
      }

      const updatedPosts = [...campaignPlan.posts];
      updatedPosts[idx] = { ...post, content: newContent };

      setCampaignPlan({ ...campaignPlan, posts: updatedPosts });

      if (auth.currentUser && reservationId) {
        await finalizeCredits(auth.currentUser.uid, reservationId, costResult);
        toast.success(`Szöveg újragenerálva!`);
      }
    } catch (error: any) {
      console.error("Error regenerating text:", error);
      if (reservationId && auth.currentUser) {
        await rollbackCredits(auth.currentUser.uid, reservationId, error.message || "Szöveg újragenerálási hiba");
      }
      toast.error("Hiba történt az újragenerálás során.");
    } finally {
      setIsGenerating(false);
      setGenerationStep(null);
    }
  };

  const handleRegenerateImage = async (idx: number) => {
    if (!campaignPlan) return;
    const user = auth.currentUser;
    if (!user) return;

    const post = campaignPlan.posts[idx];
    const costResult = calculateCredits({
      platform: post.platform,
      postTypeId: "campaign_post",
      formData: { ...campaignData, ...post },
      isRegeneration: true,
      regenerationType: "general_image",
    });

    setIsGenerating(true);
    setGenerationStep("Kép újragenerálása...");
    let reservationId: string | undefined;

    try {
      const reserveResult = await reserveCredits(user.uid, costResult, {
        description: `Kép újragenerálás: ${post.topic || post.platform} (folyamatban)`,
        platform: post.platform
      });

      if (!reserveResult.success || !reserveResult.reservationId) {
        toast.error(reserveResult.message === "Insufficient credits" ? "Nincs elég kredited a kép újragenerálásához!" : reserveResult.message);
        setIsGenerating(false);
        setGenerationStep(null);
        return;
      }
      reservationId = reserveResult.reservationId;
      
      const newImageUrl = await generateAIImage(post.imagePrompt || post.topic);

      if (newImageUrl) {
        const updatedPosts = [...campaignPlan.posts];
        updatedPosts[idx] = { ...post, imageUrl: newImageUrl };
        setCampaignPlan({ ...campaignPlan, posts: updatedPosts });

        if (auth.currentUser && reservationId) {
          // Resize thumbnail for history
          let thumbnail = null;
          if (newImageUrl && newImageUrl.startsWith("data:image")) {
            try {
              thumbnail = await resizeImage(newImageUrl, 200, 0.6);
            } catch (e) {
              console.error("Thumbnail resize failed", e);
              thumbnail = null;
            }
          } else {
            thumbnail = newImageUrl;
          }

          await finalizeCredits(auth.currentUser.uid, reservationId, costResult, {
            thumbnail: thumbnail as any
          });

          toast.success(`Sikeres kép újragenerálás!`);
        }
      } else {
        throw new Error("Sikertelen kép-generálás");
      }
    } catch (error: any) {
      console.error("Error regenerating image:", error);
      if (reservationId && auth.currentUser) {
        await rollbackCredits(auth.currentUser.uid, reservationId, error.message || "Kép újragenerálási hiba");
      }
      toast.error("Hiba történt a kép újragenerálása során.");
    } finally {
      setIsGenerating(false);
      setGenerationStep(null);
    }
  };

  const getPostsCount = () => {
    const selectedPlatforms = Object.entries(platforms)
      .filter(([_, isSelected]) => isSelected)
      .map(([platform]) => platform);

    if (selectedPlatforms.length === 0) return 0;

    const platformsCount = selectedPlatforms.length;

    let postsPerPlatform = 2;
    switch (duration) {
      case "1_week":
        postsPerPlatform = 2;
        break;
      case "2_weeks":
        postsPerPlatform = 3;
        break;
      case "1_month":
        postsPerPlatform = 5;
        break;
    }

    return platformsCount * postsPerPlatform;
  };

  const estimatedCredits = getPostsCount() === 0 ? 0 : 15 + getPostsCount() * (2 + (imageSource === 'ai' ? 5 : 0));

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    const newImages: string[] = [];
    setGenerationStep("Képek előkészítése...");
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        if (!file.type.startsWith('image/')) continue;
        
        const reader = new FileReader();
        const imageData = await new Promise<string>((resolve) => {
          reader.onload = (ev) => resolve(ev.target?.result as string);
          reader.readAsDataURL(file);
        });
        
        const resized = await resizeImage(imageData, 1024, 1024);
        newImages.push(resized);
      } catch (err) {
        console.error("Image upload failed", err);
      }
    }
    
    setCampaignImages([...campaignImages, ...newImages]);
    setGenerationStep(null);
    toast.success(`${newImages.length} kép hozzáadva a tárhoz.`);
  };

  const handleGenerateCampaign = async () => {
    console.log("Generating campaign with styleProfile:", styleProfile);
    const postsCount = getPostsCount();
    const creditCost = 15 + postsCount * (2 + (imageSource === 'ai' ? 5 : 0));
    
    const costResult: CreditCostResult = {
      total_cost: creditCost,
      base_cost: 15,
      additional_cost: creditCost - 15,
      regeneration_cost: 0,
      breakdown: [
        { item: "Kampány alapdíj", credits: 15 },
        { item: `Kampány posztok tervezése (${postsCount} db)`, credits: postsCount * 2 },
        ...(imageSource === 'ai' ? [{ item: `AI képgenerálás (${postsCount} db)`, credits: postsCount * 5 }] : [])
      ]
    };

    const user = auth.currentUser;
    if (!user) return;

    let reservationId: string | undefined;

    setIsGenerating(true);
    setGenerationStep("Kreditek lefoglalása...");

    try {
      const reserveResult = await reserveCredits(user.uid, costResult, {
        description: `Kampány tervezés: ${campaignData.name} (folyamatban)`,
        platform: "campaign"
      });

      if (!reserveResult.success || !reserveResult.reservationId) {
        toast.error(reserveResult.message);
        setIsGenerating(false);
        setGenerationStep(null);
        return;
      }
      reservationId = reserveResult.reservationId;

      // Research Step
      setGenerationStep("Internetes háttérkutatás...");
      try {
        const researchPrompt = `Végezz kutatást a következő kampány témában: ${campaignData.name}\nCélközönség: ${campaignData.audience?.description}\nCél: ${campaignData.goal}\nÍrj egy összefoglalót a legfontosabb trendekről, problémákról és megoldásokról, amiket fel lehet használni a kampányban.`;
        
        const researchResponse = await ExternalServices.performResearch(researchPrompt);
        if (researchResponse && researchResponse.success) {
          setResearchData(researchResponse.findings);
          setResearchSources(researchResponse.sources || []);
        }
      } catch (researchError) {
        console.warn("Research failed, continuing without it:", researchError);
      }

      setGenerationStep("Adatfeldogozás...");
      console.log("Generating campaign with data:", campaignData);
    } catch (e: any) {
      toast.error("Kredit foglalás nem sikerült: " + e.message);
      setIsGenerating(false);
      setGenerationStep(null);
      return;
    }

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error("Campaign plan generation timed out")),
        600000,
      ),
    );

    const generateProcess = async () => {
      const selectedPlatforms = Object.entries(platforms)
        .filter(([_, isSelected]) => isSelected)
        .map(([platform]) => platform);

      if (selectedPlatforms.length === 0) {
        throw new Error("Kérlek válassz legalább egy platformot!");
      }

      // 0. Mentés Firebase-be (Kampány brief)
      setGenerationStep("Kampány adatok mentése...");
      const user = auth.currentUser;
      if (!user) throw new Error("Nem vagy bejelentkezve!");
      const idToken = await user.getIdToken(true);

      // Remove undefined values to prevent Firestore errors
      const sanitizeForFirestore = (obj: any): any => {
        if (obj === undefined) return null;
        if (typeof obj !== "object" || obj === null) return obj;
        if (Array.isArray(obj)) return obj.map(sanitizeForFirestore);

        const newObj: any = {};
        for (const key in obj) {
          if (obj[key] !== undefined) {
            newObj[key] = sanitizeForFirestore(obj[key]);
          }
        }
        return newObj;
      };

      const templateDataToSave = sanitizeForFirestore(campaignData);
      delete templateDataToSave.id; // Ensure id is not saved in the document body

      let savedTemplateId = selectedTemplateId;
      if (!savedTemplateId || savedTemplateId.startsWith("default-")) {
        // Save as a new template/brief if not selected from existing or if it's a default template
        const newTemplateRef = await addDoc(
          collection(db, `users/${user.uid}/campaignTemplates`),
          {
            ...templateDataToSave,
            name:
              templateDataToSave.name ||
              `Kampány ${new Date().toLocaleDateString()}`,
            createdAt: serverTimestamp(),
            isDraft: true, // Mark as draft/brief from generator
          },
        );
        savedTemplateId = newTemplateRef.id;
      } else {
        // Update existing template with new data
        const templateRef = doc(
          db,
          `users/${user.uid}/campaignTemplates`,
          savedTemplateId,
        );
        await updateDoc(templateRef, {
          ...templateDataToSave,
          updatedAt: serverTimestamp(),
        });
      }

      // 0. Process uploaded files if analysis is missing but files exist
      let currentFileAnalysis = fileAnalysis;
      if (uploadedFiles && uploadedFiles.length > 0 && !currentFileAnalysis) {
        setGenerationStep("Feltöltött fájlok elemzése...");
        try {
          const filePrompt = "Kérlek elemezd a csatolt fájlokat. Foglald össze a tartalmukat és emeld ki a legfontosabb információkat, amik hasznosak lehetnek egy teljes marketing kampány megtervezéséhez és a posztok megírásához.";
          currentFileAnalysis = await generateAIText(filePrompt, uploadedFiles);
          console.log("Auto-generated file analysis for campaign:", currentFileAnalysis);
        } catch (e) {
          console.error("Failed to auto-analyze files in CampaignMode:", e);
        }
      }

      // 1. Kutatási fázis (Perplexity) - Conditional
      let researchContext = "";
      if (wantsResearch) {
        setGenerationStep("Kutatás folyamatban (Perplexity)...");

        // Fetch AI Intelligence from previous support tickets (General lessons)
        const intelligence = await getSystemIntelligence("general");

        const researchResponse = await fetch("/api/research", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            prompt: `Téma/Név: ${campaignData.name}. 
            Célközönség: ${campaignData.audience?.segment_name} - ${campaignData.audience?.description}. 
            Kapcsolat a márkával: ${campaignData.audience?.relationship_to_brand}.
            Célok: ${campaignData.goal}. 
            Típus: ${campaignData.type}.
            Életciklus: ${campaignData.lifecycle_stage}.
            Ajánlat: ${campaignData.offer?.name} (${campaignData.offer?.offer_type}).
            Fő üzenet: ${campaignData.messaging?.primary_message}.
            CTA: ${campaignData.messaging?.cta}.
            Hangnem: ${campaignData.brand?.tone_of_voice}.
            ${currentFileAnalysis ? `\n\nFONTOS: A FELTÖLTÖTT FÁJLOK TARTALMA A LEGFONTOSABB FORRÁS, KÉRLEK KIZÁRÓLAG ÉS SZIGORÚAN EBBŐL ÉPÍTKEZZ ELSŐSORBAN A KUTATÁSHOZ:\n${currentFileAnalysis}` : ""}
            ${intelligence ? `\n\nRENDSZERSZINTŰ TANULSÁGOK ÉS SZABÁLYOK A KUTATÁSHOZ:\n${intelligence}` : ""}`,
          }),
        });

        if (!researchResponse.ok) {
          const errorData = await researchResponse.json().catch(() => ({}));
          console.error(
            "Research API failed:",
            researchResponse.status,
            errorData,
          );
          toast.error("Kutatási szolgáltatás átmenetileg nem elérhető, folytatás kutatás nélkül.");
        } else {
          const researchData = await researchResponse.json();
          researchContext = researchData.research;
        }
      }

      // 2. Szövegírási fázis (OpenAI)
      setGenerationStep("Kampányterv készítése (OpenAI)...");

      const intelligence = await getSystemIntelligence("general");
      const controller = new AbortController();
      const fetchTimeoutId = setTimeout(() => controller.abort(), 300000); // 5 minutes timeout for this API call

      const originalCampaignTask = `
        Campaign Topic: ${campaignData.name}
        Audience: ${campaignData.audience?.description}
        Selected Platforms: ${selectedPlatforms.join(', ')}
        Post Count: ${postsCount}
      `;

      const planResults = await generateWithValidationRetry({
        idToken,
        originalPrompt: originalCampaignTask,
        validator: validateAndParseCampaignResponse,
        generate: async (promptText) => {
          const resp = await fetch("/api/generate-campaign", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
            body: JSON.stringify({
              formData: {
                topic: campaignData.name,
                audience: campaignData.audience?.description,
                goals: campaignData.goal,
                focus: campaignData.type,
                tone: campaignData.brand?.tone_of_voice,
                duration: duration,
                platforms: platforms,
              },
              styleProfile,
              researchData: researchContext + (currentFileAnalysis ? `\n\nFÁJL TARTALMA (ELSŐDLEGES ÉS KÖTELEZŐ FORRÁS):\n${currentFileAnalysis}` : "") + (intelligence ? `\n\nTapasztalatok:\n${intelligence}` : ""),
              postsCount,
              selectedPlatforms,
              templateData: campaignData,
              prompt: promptText === originalCampaignTask ? undefined : promptText
            }),
            signal: controller.signal,
          });
          if (!resp.ok) throw new Error("Campaign generation failed");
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

      const plan: CampaignPlan = {
        ...planResults,
        researchData: researchContext
      };

      if (!plan || !plan.posts || !Array.isArray(plan.posts)) {
        console.error("Invalid plan structure:", plan);
        throw new Error(
          "Az AI érvénytelen kampánytervet generált. Kérlek próbáld újra.",
        );
      }

      console.log("Parsed Plan:", plan);

      setGenerationStep("Képek előkészítése...");

      let postsWithImages;

      if (imageSource === "none") {
        postsWithImages = plan.posts;
      } else if (imageSource === "upload") {
        setGenerationStep("Képek társítása a tárból...");
        postsWithImages = plan.posts.map((post, index) => {
          if (campaignImages.length > 0) {
            // Distribute images from the central store to posts
            const imgUrl = campaignImages[index % campaignImages.length];
            return { ...post, imageUrl: imgUrl };
          }
          return post;
        });
      } else {
        // imageSource === 'ai' - Original logic for AI generation
        // Calculate total images including carousel slides
        const totalImages = plan.posts.reduce((acc, p) => {
          if (p.platform === "instagram" && p.slides && Array.isArray(p.slides)) {
            return acc + p.slides.length;
          }
          return acc + 1;
        }, 0);

        let completedImages = 0;

        postsWithImages = await Promise.all(
          plan.posts.map(async (post, index) => {
            try {
              let aspectRatio = "1:1";
              if (
                post.platform === "facebook" ||
                post.platform === "linkedin" ||
                post.platform === "wordpress"
              ) {
                aspectRatio = "16:9";
              }

              // Handle Instagram Carousel specifically
              if (
                post.platform === "instagram" &&
                post.slides &&
                Array.isArray(post.slides)
              ) {
                const slidesWithImages = await Promise.all(
                  post.slides.map(async (slide: any, slideIdx: number) => {
                    try {
                      const staggerDelay =
                        (index * post.slides.length + slideIdx) * 6000 +
                        Math.random() * 2000;
                      await new Promise((resolve) =>
                        setTimeout(resolve, staggerDelay),
                      );

                      const prompt = slide.imagePrompt || post.topic;
                      const imageUrl = await generateAIImage(prompt, "1:1");
                      completedImages++;
                      setGenerationStep(
                        `Képek generálása (${completedImages}/${totalImages})...`,
                      );
                      return { ...slide, image: imageUrl };
                    } catch (e) {
                      console.error("Failed to generate slide image", e);
                      completedImages++;
                      return slide;
                    }
                  }),
                );
                return { ...post, slides: slidesWithImages };
              }

              const staggerDelay = index * 6000 + Math.random() * 2000;
              await new Promise((resolve) => setTimeout(resolve, staggerDelay));

              const prompt = post.imagePrompt || post.topic;
              const imageUrl = await generateAIImage(prompt, aspectRatio);
              completedImages++;
              if (totalImages > 0) {
                setGenerationStep(
                  `Képek generálása (${completedImages}/${totalImages})...`,
                );
              }
              return { ...post, imageUrl };
            } catch (e) {
              console.error(
                `Failed to generate image for post: ${post.topic}`,
                e,
              );
              completedImages++;
              return post;
            }
          }),
        );
      }

      // Convert markdown to HTML for content
      const formattedPosts = await Promise.all(
        postsWithImages.map(async (post) => ({
          ...post,
          content: await marked.parse(post.content),
        })),
      );

      const initialDistribution: Record<Platform, number> = {} as Record<
        Platform,
        number
      >;
      formattedPosts.forEach((post) => {
        initialDistribution[post.platform] =
          (initialDistribution[post.platform] || 0) + 1;
      });
      setPlatformDistribution(initialDistribution);

      const campaignId = `campaign_${Date.now()}`;

      setCampaignPlan({
        ...plan,
        posts: formattedPosts,
        campaignId: campaignId,
      });

      setGenerationStep("Adatok mentése és kreditek véglegesítése...");
      let actualCreditCost = creditCost;
      if (imageSource === "ai") {
        const failedImagesCount = postsWithImages.filter(
          (p) => !p.imageUrl && (!p.slides || p.slides.every((s: any) => !s.image))
        ).length;
        actualCreditCost -= failedImagesCount * 5; // Refund 5 credits per failed AI image
      }
      actualCreditCost = Math.max(0, actualCreditCost);

      if (auth.currentUser) {
        try {
          // Finalize credits
          if (reservationId) {
            // Create a small thumbnail for credit history to avoid document size limits
            let thumbnail = null;
            const firstPostWithImage = formattedPosts.find((p) => p.imageUrl);
            if (firstPostWithImage?.imageUrl) {
              try {
                thumbnail = await resizeImage(
                  firstPostWithImage.imageUrl,
                  200,
                  0.6,
                );
              } catch (e) {
                console.error("Failed to resize thumbnail for credit history", e);
                thumbnail = null; // Fallback to no thumbnail if resize fails
              }
            }

            await finalizeCredits(auth.currentUser.uid, reservationId, actualCreditCost, {
              thumbnail: thumbnail as any,
              isCampaign: true,
              campaignId: campaignId
            });
          }

          // Save each post to the brand kit's history in parallel
          setGenerationStep("Posztok mentése a brand profilba...");
          console.log("Saving posts to brand kit:", activeBrandKitId);
          if (activeBrandKitId) {
            const timestamp = Date.now();
            let savedCount = 0;

            await Promise.all(
              formattedPosts.map(async (post, i) => {
                const postPath = `users/${auth.currentUser?.uid}/brandKits/${activeBrandKitId}/${post.platform}`;
                console.log(
                  `Saving post ${i + 1}/${formattedPosts.length} to:`,
                  postPath,
                );

                // Upload image to storage to avoid document size limits
                let finalImage = post.imageUrl || null;
                if (finalImage && finalImage.startsWith("data:image")) {
                  try {
                    // Parallelize upload but with a small delay
                    await new Promise((resolve) =>
                        setTimeout(resolve, i * 300),
                    );
                    finalImage = await uploadImageToStorage(
                        storage,
                        finalImage,
                        `users/${auth.currentUser?.uid}/brandKits/${activeBrandKitId}/images/${timestamp}_campaign_${i}.png`,
                    );
                  } catch (uploadError) {
                    // Silently fallback to base64 (already resized in generateAIImage)
                  }
                }

                // Also handle slide images for carousels
                let finalSlides = post.slides || null;
                if (finalSlides && Array.isArray(finalSlides)) {
                  finalSlides = await Promise.all(
                    finalSlides.map(async (slide, slideIdx) => {
                      if (slide.image && slide.image.startsWith("data:image")) {
                        try {
                          const slideUrl = await uploadImageToStorage(
                            storage,
                            slide.image,
                            `users/${auth.currentUser?.uid}/brandKits/${activeBrandKitId}/images/${timestamp}_campaign_${i}_slide_${slideIdx}.png`,
                          );
                          return { ...slide, image: slideUrl };
                        } catch (uploadError) {
                          console.error("Slide image upload failed", uploadError);
                          return slide;
                        }
                      }
                      return slide;
                    })
                  );
                }

                const postDataToSave: Record<string, any> = {
                  platform: post.platform,
                  type: post.type || "Kampány poszt",
                  content: post.content,
                  title: plan.title,
                  image: finalImage,
                  slides: finalSlides,
                  createdAt: new Date().toISOString(),
                  status: "piszkozat",
                  formData: { topic: post.topic, date: post.date },
                  creditCost: 0, // Already deducted in bulk
                  brandKitId: activeBrandKitId,
                  isCampaignPost: true,
                  campaignTitle: plan.title || null,
                  campaignId: campaignId,
                  researchData: plan.researchData || null,
                };
                
                // Remove any top-level undefined values
                Object.keys(postDataToSave).forEach(key => {
                  if (postDataToSave[key] === undefined) {
                    delete postDataToSave[key];
                  }
                });
                
                const docRef = await addDoc(collection(db, postPath), postDataToSave);
                
                await syncCalendarSummary(auth.currentUser?.uid || "", activeBrandKitId, docRef.id, postDataToSave, post.platform);

                // Update post statistics and campaigns
                if (auth.currentUser) {
                  const platformStatKey = `postStats.${post.platform}`;
                  
                  // Update user profile
                  const userRef = doc(db, 'users', auth.currentUser.uid);
                  await updateDoc(userRef, {
                    [platformStatKey]: increment(1)
                  });

                  // Update BrandKit
                  const brandKitRef = doc(db, 'users', auth.currentUser.uid, 'brandKits', activeBrandKitId);
                  await updateDoc(brandKitRef, {
                    [platformStatKey]: increment(1),
                    campaigns: arrayUnion(plan.title)
                  });
                }

                savedCount++;
                setGenerationStep(
                  `Posztok mentése (${savedCount}/${formattedPosts.length})...`,
                );
              }),
            );

            // Check for new badges after saving all posts
            if (auth.currentUser) {
              checkAndAwardBadges(auth.currentUser.uid);
            }

            console.log("All posts saved successfully");
          } else {
            console.warn("No activeBrandKitId, skipping post save.");
            toast.error(
              "Nincs kiválasztva brand profil, a posztok nem mentődtek el.",
            );
          }

          toast.success(
            `Sikeres kampány generálás! Levonva: ${actualCreditCost} kredit.`,
          );
        } catch (error) {
          console.error("Firestore save error:", error);
          handleFirestoreError(error, OperationType.UPDATE, `users/${auth.currentUser.uid}`);
        }
      } else {
        console.warn(
          "No auth.currentUser, skipping credit deduction and post save.",
        );
      }
    };

    try {
      await Promise.race([generateProcess(), timeoutPromise]);
    } catch (error: any) {
      console.error("Campaign generation error:", error);
      
      if (reservationId && auth.currentUser) {
        await rollbackCredits(auth.currentUser.uid, reservationId, error.message || "Generálási hiba");
      }

      toast.error(
        error instanceof Error
          ? error.message
          : "Hiba történt a kampány generálása során.",
      );
    } finally {
      console.log("Setting isGenerating to false in CampaignMode");
      setIsGenerating(false);
      setGenerationStep(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-full overflow-y-auto custom-scrollbar">
      <div className="flex-1 p-4 md:p-4 lg:p-4">
        <div className="w-full space-y-8">
          {/* Header Section */}
          <div className="text-center space-y-4 mb-12 relative z-10 px-4">
            <div className="w-24 h-24 glass-card rounded-[32px] flex items-center justify-center mx-auto mb-8 relative shadow-2xl overflow-hidden group">
              <div 
                className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity duration-500"
                style={{ backgroundColor: brandColor || 'var(--primary)' }}
              />
              <Target className="w-12 h-12 text-primary relative z-10" />
            </div>
            <h1 className="text-4xl md:text-7xl font-black tracking-tighter leading-tight text-foreground drop-shadow-sm">
              Kampány Tervező
            </h1>
            <p className="text-muted-foreground text-lg md:text-2xl max-w-2xl mx-auto font-medium leading-relaxed">
              Tervezz meg egy teljes kampányt percek alatt. Add meg a témát, a
              célközönséget, és az AI elkészíti a teljes posztolási naptárat
              képekkel együtt.
            </p>
          </div>

          <div className="max-w-4xl mx-auto w-full px-4 pb-20">
            <AnimatePresence mode="wait">
              {!campaignPlan && !isGenerating ? (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="w-full"
                >
                  {/* Form Pane */}
                  <aside className="w-full glass-card rounded-[32px] shadow-2xl overflow-hidden flex flex-col transition-all duration-500 relative">
              <div className="absolute -top-24 -left-24 w-64 h-64 bg-primary/5 blur-[96px] rounded-full pointer-events-none" />

              <div className="p-8 border-b border-[#0F2E48]/5 dark:border-white/5 bg-white/10 dark:bg-[#0F2E48]/10 relative z-10 backdrop-blur-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center text-primary shadow-inner">
                      <Target className="w-7 h-7" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-foreground tracking-tight">
                        Beállítások
                      </h2>
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest mt-1">
                        Kampány alapbeállítások
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleMagicFill}
                    disabled={isGenerating}
                    className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-xl text-xs font-black uppercase tracking-tighter hover:bg-primary hover:text-white transition-all active:scale-95 group shadow-sm"
                  >
                    <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                    <span>Varázskitöltés</span>
                  </button>
                </div>
              </div>

              <div className="p-8 space-y-8 relative z-10">
                {/* Brand Kit Selector */}
                <div className="p-4 rounded-[28px] border bg-muted/30 border-border">
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center  shrink-0">
                        <Sparkles className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-widest text-foreground">
                          Brand profil
                        </h3>
                      </div>
                    </div>
                    <div className="relative">
                      <button
                        onClick={() => setIsBrandSelectorOpen(true)}
                        className="w-full bg-card border border-border rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all font-bold text-foreground shadow-sm flex items-center justify-between"
                      >
                        <span className="truncate">
                          {activeBrandKit?.name || "Válassz profilt"}
                        </span>
                        <ChevronRight className="w-4 h-4 opacity-60" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Multi-step Form */}
                <div className="space-y-6">
                  {/* Progress Bar */}
                  <div className="flex gap-2 mb-6">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-2 flex-1 rounded-lg transition-colors ${step <= currentStep ? "bg-primary" : "bg-muted"}`}
                      />
                    ))}
                  </div>

                  {currentStep === 1 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                          <LayoutTemplate className="w-4 h-4" /> Kampány Sablon{" "}
                          <span className="text-[10px] text-primary lowercase font-bold">
                            (Opcionális)
                          </span>
                        </label>
                        <div className="relative">
                          <Select
                            value={selectedTemplateId || ""}
                            onValueChange={(templateId) => {
                              setSelectedTemplateId(templateId);
                              const template = campaignTemplates.find(
                                (t) => t.id === templateId,
                              );
                              if (template) {
                                setCampaignData({
                                  ...campaignData,
                                  ...template,
                                });
                              }
                            }}
                          >
                            <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl">
                              <SelectValue placeholder="Válassz egy sablont..." />
                            </SelectTrigger>
                            <SelectContent>
                              {campaignTemplates.map((template) => (
                                <SelectItem
                                  key={template.id}
                                  value={template.id}
                                >
                                  {template.name} ({template.type})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                            <MessageSquare className="w-4 h-4" /> Kampány Témája /
                            Neve{" "}
                            <span className="text-[10px] text-destructive lowercase font-bold">
                              (Kötelező)
                            </span>
                          </label>
                          <input
                            type="text"
                            value={campaignData.name || ""}
                            onChange={(e) =>
                              setCampaignData({
                                ...campaignData,
                                name: e.target.value,
                              })
                            }
                            placeholder="Pl. Tavaszi kollekció bevezetése..."
                            className="w-full bg-muted/50 border border-border rounded-lg px-6 py-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium shadow-sm text-foreground placeholder:text-muted-foreground/50"
                          />
                        </div>

                        {/* Research Toggle */}
                        <div className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl border border-primary/10">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-lg">
                              <Globe className="w-4 h-4 text-primary" />
                            </div>
                            <div>
                              <p className="text-xs font-bold text-foreground">AI Kutatás</p>
                              <p className="text-[10px] text-muted-foreground">Piackutatás és trend elemzés a témában</p>
                            </div>
                          </div>
                          <button
                            onClick={() => setWantsResearch(!wantsResearch)}
                            className={`w-12 h-6 rounded-full transition-colors relative ${wantsResearch ? 'bg-primary' : 'bg-muted'}`}
                          >
                            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${wantsResearch ? 'left-7' : 'left-1'}`} />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="glass-label">
                            Típus
                          </label>
                          <Select
                            value={campaignData.type || "brand_awareness"}
                            onValueChange={(val) =>
                              setCampaignData({
                                ...campaignData,
                                type: val as CampaignType,
                              })
                            }
                          >
                            <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl">
                              <SelectValue placeholder="Válassz típust" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="brand_awareness">
                                Márkaépítő
                              </SelectItem>
                              <SelectItem value="product_launch">
                                Termékbevezető
                              </SelectItem>
                              <SelectItem value="promotion">
                                Promóciós
                              </SelectItem>
                              <SelectItem value="lead_gen">
                                Lead-generáló
                              </SelectItem>
                              <SelectItem value="education">
                                Edukációs
                              </SelectItem>
                              <SelectItem value="trust">
                                Bizalomépítő
                              </SelectItem>
                              <SelectItem value="engagement">
                                Elköteleződés
                              </SelectItem>
                              <SelectItem value="retention">
                                Megtartó
                              </SelectItem>
                              <SelectItem value="winback">
                                Visszanyerő
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <label className="glass-label">
                            Életciklus
                          </label>
                          <Select
                            value={campaignData.lifecycle_stage || "awareness"}
                            onValueChange={(val) =>
                              setCampaignData({
                                ...campaignData,
                                lifecycle_stage: val as LifecycleStage,
                              })
                            }
                          >
                            <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl">
                              <SelectValue placeholder="Válassz szakaszt" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="awareness">
                                Tudatosítás
                              </SelectItem>
                              <SelectItem value="consideration">
                                Megfontolás
                              </SelectItem>
                              <SelectItem value="conversion">
                                Konverzió
                              </SelectItem>
                              <SelectItem value="retention">
                                Megtartás
                              </SelectItem>
                              <SelectItem value="winback">
                                Visszanyerés
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                          <Target className="w-4 h-4" /> Kampány Célja{" "}
                          <span className="text-[10px] text-destructive lowercase font-bold">
                            (Kötelező)
                          </span>
                        </label>
                        <textarea
                          value={campaignData.goal || ""}
                          onChange={(e) =>
                            setCampaignData({
                              ...campaignData,
                              goal: e.target.value,
                            })
                          }
                          placeholder="Pl. Márkaismertség növelése, eladások ösztönzése..."
                          rows={3}
                          className="w-full bg-muted/50 border border-border rounded-2xl px-6 py-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none font-medium shadow-sm text-foreground placeholder:text-muted-foreground/50"
                        />
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                      <div className="bg-primary/5 p-6 rounded-[32px] border border-primary/10 mb-6">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <FileText className="w-5 h-5 text-primary" />
                          </div>
                          <h3 className="text-lg font-black uppercase tracking-tight">Kampány Brief</h3>
                        </div>
                        <p className="text-sm text-muted-foreground font-medium mb-6">
                          Itt adhatod meg a kampány legfontosabb stratégiai alapjait. Minél részletesebb, annál pontosabb lesz a generált tartalom.
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="glass-label whitespace-nowrap overflow-hidden text-ellipsis mb-0">Iparág / Szektor</label>
                            <InteractiveHelp fieldId="industry" label="Iparág / Szektor" />
                            <input
                              type="text"
                              value={getNestedValue(["brand", "industry"])}
                              onChange={(e) => updateNestedState(["brand", "industry"], e.target.value)}
                              placeholder="Pl. Ingatlan, Kozmetika..."
                              className="glass-input w-full"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="glass-label mb-0">Pozicionálás</label>
                            <InteractiveHelp fieldId="positioning" label="Pozicionálás" />
                            <input
                              type="text"
                              value={getNestedValue(["brand", "positioning"])}
                              onChange={(e) => updateNestedState(["brand", "positioning"], e.target.value)}
                              placeholder="Pl. Prémium megoldás..."
                              className="glass-input w-full"
                            />
                          </div>
                        </div>

                        <div className="space-y-2 mt-4">
                          <label className="glass-label mb-0">Márka Értékek</label>
                          <InteractiveHelp fieldId="values" label="Márka Értékek" />
                          <input
                            type="text"
                            value={(getNestedValue(["brand", "values"]) || []).join(", ")}
                            onChange={(e) => updateNestedState(["brand", "values"], e.target.value.split(",").map(v => v.trim()).filter(v => v))}
                            placeholder="Innováció, Megbízhatóság..."
                            className="glass-input w-full"
                          />
                        </div>

                        <div className="space-y-2 mt-6">
                          <label className="glass-label mb-0">Termék / Szolgáltatás Leírása</label>
                          <InteractiveHelp fieldId="offer_description" label="Termék / Szolgáltatás Leírása" />
                          <textarea
                            value={getNestedValue(["offer", "description"])}
                            onChange={(e) => updateNestedState(["offer", "description"], e.target.value)}
                            placeholder="Miről szól pontosan a szolgáltatásod? Milyen funkciói vannak?"
                            rows={4}
                            className="w-full bg-muted/50 border border-border rounded-2xl px-6 py-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none font-medium shadow-sm text-foreground placeholder:text-muted-foreground/50"
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                          <div className="space-y-2">
                            <label className="glass-label mb-0">Fő Ígéret</label>
                            <InteractiveHelp fieldId="promise" label="Fő Ígéret" />
                            <input
                              type="text"
                              value={getNestedValue(["offer", "promise"])}
                              onChange={(e) => updateNestedState(["offer", "promise"], e.target.value)}
                              placeholder="A legfőbb értékajánlat..."
                              className="glass-input w-full"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="glass-label mb-0">Alátámasztás (Proof)</label>
                            <InteractiveHelp fieldId="proof_points" label="Alátámasztás (Proof)" />
                            <input
                              type="text"
                              value={(getNestedValue(["offer", "proof_points"]) || []).join(", ")}
                              onChange={(e) => updateNestedState(["offer", "proof_points"], e.target.value.split(",").map(v => v.trim()).filter(v => v))}
                              placeholder="Statisztika, Vélemény..."
                              className="glass-input w-full"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="glass-label mb-0">Hangnem</label>
                          <InteractiveHelp fieldId="tone" label="Hangnem" />
                          <Select
                            value={getNestedValue(["brand", "tone_of_voice"])}
                            onValueChange={(val) => updateNestedState(["brand", "tone_of_voice"], val)}
                          >
                            <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl text-left">
                              <SelectValue placeholder="Válassz hangnemet" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Professzionális">Professzionális</SelectItem>
                              <SelectItem value="Barátságos">Barátságos</SelectItem>
                              <SelectItem value="Lelkes">Lelkes</SelectItem>
                              <SelectItem value="Provokatív">Provokatív</SelectItem>
                              <SelectItem value="Szakértői, edukatív">Szakértői, edukatív</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <label className="glass-label text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 mb-0">
                            <Users className="w-4 h-4" /> Célközönség Neve
                          </label>
                          <InteractiveHelp fieldId="segment_name" label="Célközönség Neve" />
                          <input
                            type="text"
                            value={getNestedValue(["audience", "segment_name"])}
                            onChange={(e) => updateNestedState(["audience", "segment_name"], e.target.value)}
                            placeholder="Pl. Fiatal anyukák..."
                            className="glass-input w-full"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="glass-label mb-0">Célközönség Részletes Leírása</label>
                        <InteractiveHelp fieldId="audience_description" label="Célközönség Részletes Leírása" />
                        <textarea
                          value={getNestedValue(["audience", "description"])}
                          onChange={(e) => updateNestedState(["audience", "description"], e.target.value)}
                          placeholder="Kiknek szól ez a kampány? Mik a tipikus jellemzőik?"
                          rows={3}
                          className="w-full bg-muted/50 border border-border rounded-2xl px-6 py-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none font-medium shadow-sm text-foreground placeholder:text-muted-foreground/50"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="glass-label mb-0">Vágyak</label>
                          <InteractiveHelp fieldId="desires" label="Vágyak" />
                          <input
                            type="text"
                            value={(getNestedValue(["audience", "desires"]) || []).join(", ")}
                            onChange={(e) => updateNestedState(["audience", "desires"], e.target.value.split(",").map(v => v.trim()).filter(v => v))}
                            placeholder="Mit akarnak elérni?"
                            className="glass-input w-full"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="glass-label mb-0">Fájdalompontok</label>
                          <InteractiveHelp fieldId="pain_points" label="Fájdalompontok" />
                          <input
                            type="text"
                            value={(getNestedValue(["audience", "pain_points"]) || []).join(", ")}
                            onChange={(e) => updateNestedState(["audience", "pain_points"], e.target.value.split(",").map(v => v.trim()).filter(v => v))}
                            placeholder="Mi okoz nekik nehézséget?"
                            className="glass-input w-full"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="glass-label font-bold text-primary mb-0">Fő Üzenet & CTA</label>
                        <InteractiveHelp fieldId="primary_message" label="Fő Üzenet" />
                        <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10 space-y-4">
                          <textarea
                            value={getNestedValue(["messaging", "primary_message"])}
                            onChange={(e) => updateNestedState(["messaging", "primary_message"], e.target.value)}
                            placeholder="Mi a kampány legfontosabb üzenete?"
                            className="w-full bg-transparent border-none focus:ring-0 text-sm font-medium resize-none"
                            rows={2}
                          />
                          <div className="flex items-center gap-2 pt-2 border-t border-primary/10">
                            <span className="text-[10px] font-black uppercase text-primary/60">CTA:</span>
                            <input
                              type="text"
                              value={getNestedValue(["messaging", "cta"])}
                              onChange={(e) => updateNestedState(["messaging", "cta"], e.target.value)}
                              placeholder="Pl. Vásárolj most!"
                              className="bg-transparent border-none focus:ring-0 text-sm font-bold w-full"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 4 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                      <div className="flex flex-col gap-4">
                        <label className="glass-label flex items-center gap-2">
                          <Image className="w-4 h-4" /> Képek Kezelése
                        </label>
                        
                        <div className="grid grid-cols-3 gap-3">
                          {[
                            { id: 'ai', label: 'AI Generálás', icon: Sparkles, desc: 'Az AI készít képeket' },
                            { id: 'upload', label: 'Feltöltés', icon: Upload, desc: 'Saját képek használata' },
                            { id: 'none', label: 'Kihagyás', icon: Trash2, desc: 'Csak szöveges posztok' }
                          ].map((opt) => (
                            <button
                              key={opt.id}
                              onClick={() => setImageSource(opt.id as any)}
                              className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                                imageSource === opt.id
                                  ? "bg-primary/10 border-primary text-primary shadow-sm"
                                  : "bg-muted/50 border-transparent text-muted-foreground hover:bg-muted"
                              }`}
                            >
                              <opt.icon className="w-5 h-5" />
                              <div className="text-center">
                                <div className="text-xs font-black uppercase truncate">{opt.label}</div>
                                <div className="text-[10px] opacity-60 hidden md:block">{opt.desc}</div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {imageSource === 'upload' && (
                        <div className="space-y-4 animate-in zoom-in-95 duration-200">
                          <div className="p-8 border-2 border-dashed border-border rounded-[32px] flex flex-col items-center justify-center gap-4 bg-muted/20 hover:bg-muted/30 transition-all group relative">
                            <Upload className="w-10 h-10 text-muted-foreground group-hover:text-primary transition-colors" />
                            <div className="text-center">
                              <p className="text-sm font-bold text-foreground">Központi Kampány Tár</p>
                              <p className="text-xs text-muted-foreground">Ide töltsd fel a kampányhoz tartozó képeket</p>
                            </div>
                            <input
                              type="file"
                              multiple
                              accept="image/*"
                              onChange={handleImageUpload}
                              className="absolute inset-0 opacity-0 cursor-pointer"
                            />
                            <Button variant="outline" className="rounded-full px-6">
                              Képek Kiválasztása
                            </Button>
                          </div>

                          {campaignImages.length > 0 && (
                            <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
                              {campaignImages.map((img, idx) => (
                                <div key={idx} className="relative aspect-square rounded-xl overflow-hidden group border border-border">
                                  <img src={img} alt="Uploaded" className="w-full h-full object-cover" />
                                  <button
                                    onClick={() => setCampaignImages(campaignImages.filter((_, i) => i !== idx))}
                                    className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {imageSource === 'ai' && (
                        <div className="p-6 bg-primary/5 rounded-2xl border border-primary/10 flex items-center gap-4">
                          <div className="p-3 bg-primary/10 rounded-xl">
                            <Sparkles className="w-6 h-6 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-bold">Automatikus AI Képgenerálás</p>
                            <p className="text-xs text-muted-foreground">A rendszer a posztok témája alapján egyedi képeket generál a Nano Banana Pro modellel.</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {currentStep === 5 && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                          <Calendar className="w-4 h-4" /> Időtartam
                        </label>
                        <Select
                          value={duration}
                          onValueChange={(val) => setDuration(val as any)}
                        >
                          <SelectTrigger className="glass-select w-full h-11 border-none bg-muted/50 rounded-xl text-left">
                            <SelectValue placeholder="Válassz időtartamot" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1_week">1 Hét</SelectItem>
                            <SelectItem value="2_weeks">2 Hét</SelectItem>
                            <SelectItem value="1_month">1 Hónap</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-4">
                        <label className="glass-label">Platformok</label>
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { id: "facebook", icon: Facebook, label: "Facebook", color: "#1877F2" },
                            { id: "instagram", icon: Instagram, label: "Instagram", color: "#E4405F" },
                            { id: "linkedin", icon: Linkedin, label: "LinkedIn", color: "#0A66C2" },
                            { id: "wordpress", icon: Globe, label: "WordPress", color: "#21759B" },
                          ].map((platform) => {
                            const Icon = platform.icon;
                            const isConnected = activeBrandKit?.[`${platform.id === "instagram" ? "ig" : platform.id === "linkedin" ? "li" : platform.id === "facebook" ? "fb" : "wp"}Connected` as keyof BrandKit];
                            const isSelected = platforms[platform.id as Platform];
                            return (
                              <button
                                key={platform.id}
                                onClick={() => handlePlatformClick(platform.id as Platform)}
                                disabled={!isConnected}
                                className={`flex items-center gap-3 p-4 rounded-2xl border transition-all active:scale-[0.98] ${
                                  !isConnected ? "opacity-60 grayscale cursor-not-allowed" : ""
                                } ${
                                  isSelected
                                    ? "bg-primary/10 border-primary text-primary shadow-sm"
                                    : "bg-muted/50 border-transparent text-muted-foreground hover:bg-muted hover:text-foreground"
                                }`}
                              >
                                <div className={`w-5 h-5 rounded flex items-center justify-center border ${isSelected ? "bg-primary border-primary" : "border-border"}`}>
                                  {isSelected && <CheckCircle className="w-3 h-3 text-primary-foreground" />}
                                </div>
                                <Icon className="w-5 h-5" style={{ color: isSelected ? "currentColor" : platform.color }} />
                                <span className="text-sm font-bold">{platform.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex justify-between pt-4 border-t border-border mt-6">
                    <button
                      onClick={() =>
                        setCurrentStep((prev) => Math.max(1, prev - 1))
                      }
                      disabled={currentStep === 1}
                      className="px-4 py-2 text-sm font-bold text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors"
                    >
                      Vissza
                    </button>
                    {currentStep < totalSteps ? (
                      <button
                        onClick={() =>
                          setCurrentStep((prev) =>
                            Math.min(totalSteps, prev + 1),
                          )
                        }
                        className="glass-btn-primary px-6 py-2 text-sm"
                      >
                        Tovább
                      </button>
                    ) : (
                      <div className="w-24" /> // Placeholder to keep layout balanced
                    )}
                  </div>
                </div>

                <div className="pt-6 border-t border-border flex flex-col gap-4">
                  {profileData && profileData.credits < estimatedCredits && (
                    <div className="w-full bg-destructive/10 text-destructive p-4 rounded-lg border border-destructive/20 text-sm font-medium flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold mb-1">Nincs elég kredited!</p>
                        <p className="opacity-90">
                          A kampány generálása {estimatedCredits} kreditbe
                          kerül, de neked csak {profileData.credits} van.
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="bg-muted/30 p-4 rounded-2xl border border-border space-y-3">
                    <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                      <span>Kredit Részletezés</span>
                      <Award className="w-3 h-3" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-muted-foreground">Stratégiai tervezés</span>
                        <span>15 kredit</span>
                      </div>
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-muted-foreground">{getPostsCount()} poszt generálása (2 kr/db)</span>
                        <span>{getPostsCount() * 2} kredit</span>
                      </div>
                      {imageSource === 'ai' && (
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-muted-foreground">AI Képgenerálás ({getPostsCount()} kép, 5 kr/db)</span>
                          <span>{getPostsCount() * 5} kredit</span>
                        </div>
                      )}
                      <div className="pt-2 border-t border-border flex justify-between items-center">
                        <span className="text-xs font-black uppercase tracking-tight">Összesen:</span>
                        <span className="text-base font-black text-primary">
                          {new Intl.NumberFormat("hu-HU").format(estimatedCredits)} kredit
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleGenerateCampaign}
                    disabled={
                      !campaignData.name ||
                      !campaignData.audience?.description ||
                      !campaignData.goal ||
                      !campaignData.type ||
                      Object.values(platforms).every((v) => !v) ||
                      (profileData
                        ? profileData.credits < estimatedCredits
                        : false) ||
                      isGenerating
                    }
                    className="glass-btn-primary w-full flex items-center justify-center gap-2 text-lg hover:scale-105 active:scale-95 disabled:bg-muted disabled:text-muted-foreground"
                  >
                      {isGenerating ? (
                        <>
                          <div className="relative">
                            <Award className="w-5 h-5 animate-spin" />
                          </div>
                          <span>Generálás...</span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-5 h-5" />
                          <span>Kampány Generálása</span>
                        </>
                      )}
                  </button>
                </div>
              </div>
                  </aside>
                </motion.div>
              ) : (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full"
                >
                  {/* Main Content Area */}
                  <div className="w-full min-w-0">
                    {isGenerating ? (
                      <div className="min-h-[600px] flex flex-col items-center justify-center text-center p-12 md:p-16 glass-card border-2 border-dashed border-border rounded-[48px] backdrop-blur-xl ">
                        <div className="flex flex-col items-center justify-center gap-8 translate-y-[-20px]">
                          <div className="relative">
                            <div className="w-24 h-24 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                            <Award className="w-10 h-10 text-primary absolute inset-0 m-auto animate-pulse" />
                          </div>
                          <div className="space-y-4">
                            <p className="text-xl md:text-2xl font-black uppercase tracking-widest text-primary animate-pulse">
                              Stratégiai tervezés folyamatban...
                            </p>
                            <p className="text-sm text-foreground/50 font-medium tracking-tight max-w-sm mx-auto">
                              Az AI most állítja össze a kampány elemeit, megtervezi a platformonkénti stratégiát és generálja a tartalmakat. 
                              Ez 30-45 másodpercet is igénybe vehet.
                            </p>
                            <div className="pt-4 flex items-center justify-center gap-3">
                              <Loader2 className="w-4 h-4 animate-spin text-primary" />
                              <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{generationStep || "AI MŰVELETEK..."}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8">
                    <div className="glass-card rounded-[40px] p-8 md:p-10 shadow-2xl relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-8 opacity-5">
                        <Target className="w-48 h-48 text-primary" />
                      </div>

                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-8">
                          <h2 className="text-4xl font-black text-foreground tracking-tight">
                            {campaignPlan.title}
                          </h2>
                          <button
                            onClick={() => setCampaignPlan(null)}
                            className="glass-btn-secondary px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all active:scale-95"
                          >
                            Új Kampány
                          </button>
                        </div>
                        <p className="text-foreground/70 text-xl leading-relaxed mb-10 max-w-4xl">
                          {campaignPlan.summary}
                        </p>

                    {/* Analytics & Settings Section */}
                    <div className="mb-10 space-y-8">
                      <div className="space-y-4">
                        <h3 className="text-sm font-black text-foreground uppercase tracking-widest flex items-center gap-2">
                          <BarChart3 className="w-4 h-4 text-primary" /> Kampány
                          Statisztika & Beállítások
                        </h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 flex flex-col items-center justify-center gap-2">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                              <Hash className="w-5 h-5" />
                            </div>
                            <div className="text-center">
                              <p className="text-[10px] font-black uppercase tracking-widest text-primary/80">
                                Összes Poszt
                              </p>
                              <p className="text-2xl font-black text-primary">
                                {campaignPlan.posts.length}
                              </p>
                            </div>
                          </div>
                          {Object.entries(platformDistribution).map(
                            ([platform, count]) => {
                              const PlatformIcon =
                                platform === "facebook"
                                  ? Facebook
                                  : platform === "instagram"
                                    ? Instagram
                                    : platform === "linkedin"
                                      ? Linkedin
                                      : Globe;
                              return (
                                <div
                                  key={platform}
                                  className="bg-muted/30 border border-border rounded-2xl p-4 flex flex-col items-center justify-center gap-3"
                                >
                                  <div className="w-10 h-10 rounded-full bg-background shadow-sm flex items-center justify-center text-muted-foreground">
                                    <PlatformIcon className="w-5 h-5" />
                                  </div>
                                  <div className="text-center w-full">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2">
                                      {platform}
                                    </p>
                                    <div className="flex items-center justify-between bg-background rounded-lg border border-border p-1">
                                      <button
                                        onClick={() =>
                                          handleDistributionChange(
                                            platform as Platform,
                                            -1,
                                          )
                                        }
                                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                      >
                                        -
                                      </button>
                                      <span className="text-sm font-black text-foreground w-6 text-center">
                                        {count}
                                      </span>
                                      <button
                                        onClick={() =>
                                          handleDistributionChange(
                                            platform as Platform,
                                            1,
                                          )
                                        }
                                        className="w-6 h-6 flex items-center justify-center rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            },
                          )}
                        </div>
                      </div>

                      <div className="flex justify-between items-center border-t border-border pt-6">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={handleSaveCampaign}
                            disabled={isGenerating}
                            className="px-6 py-3 bg-transparent border border-border text-foreground font-bold rounded-xl shadow-sm hover:bg-muted transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            {isGenerating ? (
                              <div className="relative">
                               <Award className="w-4 h-4 animate-spin text-primary" />
                              </div>
                            ) : (
                              <Save className="w-4 h-4" />
                            )}
                            Jóváhagyás
                          </button>
                          <button
                            onClick={() => setIsScheduleModalOpen(true)}
                            disabled={isGenerating}
                            className="px-6 py-3 bg-primary/10 text-primary border border-primary/20 font-bold rounded-xl shadow-sm hover:bg-primary/20 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                          >
                            <Clock className="w-4 h-4" />
                            Időzítés
                          </button>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="text-xs font-bold text-muted-foreground/60 tracking-tight">
                            {Object.values(platformDistribution).reduce(
                              (a: number, b: number) => a + b,
                              0,
                            )}{" "}
                            / {campaignPlan.posts.length} poszt kiosztva
                          </span>
                          <button
                            onClick={handleRegenerateCampaign}
                            disabled={
                              Object.values(platformDistribution).reduce(
                                (a: number, b: number) => a + b,
                                0,
                              ) !== campaignPlan.posts.length || isGenerating
                            }
                            className="glass-btn-primary px-6 py-3 flex items-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isGenerating ? (
                              <div className="relative">
                               <Award className="w-4 h-4 animate-spin" />
                              </div>
                            ) : (
                              <RefreshCw className="w-4 h-4" />
                            )}
                            Újragenerálás (10 kredit)
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-12">
                      <div className="flex items-center justify-between px-4">
                        <h3 className="text-2xl font-black text-foreground tracking-tight">
                          Kampány Ütemterv
                        </h3>
                        <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span>
                            {duration === "1_week"
                              ? "7 nap"
                              : duration === "2_weeks"
                                ? "14 nap"
                                : "30 nap"}
                          </span>
                        </div>
                      </div>

                      <div className="relative space-y-8 before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                        {campaignPlan.posts.map((post, idx) => {
                          const PlatformIcon =
                            post.platform === "facebook"
                              ? Facebook
                              : post.platform === "instagram"
                                ? Instagram
                                : post.platform === "linkedin"
                                  ? Linkedin
                                  : Globe;

                          return (
                            <div
                              key={idx}
                              className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group"
                            >
                              {/* Dot */}
                              <div className="flex items-center justify-center w-10 h-10 rounded-full border shadow-sm absolute left-0 md:left-1/2 md:-translate-x-1/2 z-10 group-hover:scale-110 transition-all bg-card border-border text-primary">
                                <PlatformIcon className="w-5 h-5" />
                              </div>

                              {/* Content Card */}
                              <div className="w-full ml-12 md:ml-0 md:w-[calc(50%-2.5rem)] rounded-lg p-6 md:p-8 shadow-xl border transition-all hover:shadow-sm hover:-translate-y-1 bg-card text-card-foreground border-border">
                                <div className="flex items-center justify-between mb-4">
                                  <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-primary/10 text-primary px-3 py-1 rounded-lg">
                                    {post.date}
                                  </span>
                                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground/60">
                                    {post.platform}
                                  </span>
                                </div>

                                <h4 className="text-lg md:text-xl font-black mb-4 leading-tight text-foreground">
                                  {post.topic}
                                </h4>

                                <div className="grid grid-cols-1 gap-6">
                                  {post.platform === "instagram" && post.slides && post.slides.length > 0 ? (
                                    <div className="space-y-4">
                                      <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-black text-primary uppercase bg-primary/5 px-2 py-0.5 rounded-md">
                                          Instagram Carousel ({post.slides.length} slide)
                                        </span>
                                      </div>
                                      <div className="flex gap-3 overflow-x-auto pb-4 px-1 -mx-1 scrollbar-hide">
                                        {post.slides.map((slide: any, sIdx: number) => (
                                          <div key={sIdx} className="min-w-[200px] bg-muted/50 rounded-xl overflow-hidden border border-border shadow-sm flex-shrink-0 group relative">
                                            {slide.image ? (
                                              <div className="aspect-square relative">
                                                <img
                                                  src={slide.image}
                                                  alt={`Slide ${sIdx + 1}`}
                                                  className="w-full h-full object-cover"
                                                  referrerPolicy="no-referrer"
                                                />
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center p-4 text-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                  <p className="text-white text-[10px] font-bold line-clamp-4 italic uppercase">
                                                    {slide.text}
                                                  </p>
                                                </div>
                                              </div>
                                            ) : (
                                              <div className="aspect-square flex items-center justify-center bg-primary/5 p-4 text-center">
                                                <p className="text-primary font-black text-xs uppercase italic tracking-tighter">
                                                  {slide.text}
                                                </p>
                                              </div>
                                            )}
                                            <div className="p-2 border-t border-border bg-card/50">
                                              <p className="text-[9px] font-bold text-muted-foreground truncate">
                                                Slide {sIdx + 1}
                                              </p>
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ) : post.imageUrl ? (
                                    <div className="aspect-video rounded-2xl overflow-hidden border border-border shadow-inner">
                                      <img
                                        src={post.imageUrl}
                                        alt={post.topic}
                                        className="w-full h-full object-cover cursor-zoom-in"
                                        referrerPolicy="no-referrer"
                                        onClick={() =>
                                          setEnlargedImage(post.imageUrl!)
                                        }
                                      />
                                    </div>
                                  ) : null}

                                  <div className="bg-muted/30 rounded-2xl p-4 md:p-6 border border-border overflow-hidden">
                                    <div
                                      className="prose prose-sm max-w-none prose-p:leading-relaxed line-clamp-6 break-words dark:prose-invert"
                                      dangerouslySetInnerHTML={{
                                        __html: DOMPurify.sanitize(
                                          post.content,
                                        ),
                                      }}
                                    />
                                  </div>
                                </div>

                                <div className="mt-6 pt-6 border-t border-border flex flex-wrap justify-end gap-3">
                                  <button
                                    onClick={() => {
                                      setEditingPostIdx(idx);
                                      setEditedPostContent(post.content);
                                      setEditedPostSlides(post.slides && Array.isArray(post.slides) ? JSON.parse(JSON.stringify(post.slides)) : null);
                                    }}
                                    className="px-3 py-2 rounded-lg text-[10px] font-bold bg-transparent border border-border hover:bg-muted transition-all active:scale-95 flex items-center gap-2 shadow-sm"
                                  >
                                    <Edit3 className="w-3 h-3" />
                                    Szerkesztés
                                  </button>

                                  <button
                                    onClick={() => handleReportErrorFromCampaign(idx)}
                                    className="px-3 py-2 rounded-lg text-[10px] font-bold bg-transparent border border-destructive/30 hover:bg-destructive/10 text-destructive/80 transition-all active:scale-95 flex items-center gap-2 shadow-sm"
                                    title="Hiba jelentése"
                                  >
                                    <AlertCircle className="w-3 h-3" />
                                    Hiba
                                  </button>

                                  <button
                                    onClick={() => {
                                      setSchedulingPostIdx(idx);
                                      setIndividualScheduleDate(() => {
                                        const now = new Date();
                                        now.setHours(now.getHours() + 1);
                                        now.setMinutes(0);
                                        return now.toISOString().slice(0, 16);
                                      });
                                    }}
                                    className="px- py-rounded-lg text-[10px] font-bold hover:bg-primary/20 transition-all active:scale-95 flex items-center gap-2 shadow-sm"
                                  >
                                    <Clock className="w-3 h-3" />
                                    Időzítés
                                  </button>

                                  <div className="flex flex-col items-center gap-1">
                                    <button
                                      onClick={() => handleRegenerateText(idx)}
                                      className="px- py-rounded-lg text-[10px] font-bold hover:bg-primary/90 transition-all active:scale-95 flex items-center gap-2 shadow-sm"
                                    >
                                      <RefreshCw className="w-3 h-3" />
                                      Szöveg újra
                                    </button>
                                    <span className="text-[8px] text-muted-foreground font-medium">
                                      1 kredit
                                    </span>
                                  </div>
                                  <div className="flex flex-col items-center gap-1">
                                    <button
                                      onClick={() => handleRegenerateImage(idx)}
                                      className="px- py-rounded-lg text-[10px] font-bold hover:bg-primary/90 transition-all active:scale-95 flex items-center gap-2 shadow-sm"
                                    >
                                      <RefreshCw className="w-3 h-3" />
                                      Kép újra
                                    </button>
                                    <span className="text-[8px] text-muted-foreground font-medium">
                                      3 kredit
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </div>
      {/* Edit Modal */}
      <AnimatePresence>
        {editingPostIdx !== null &&
          campaignPlan &&
          createPortal(
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                onClick={() => setEditingPostIdx(null)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-card w-full max-w-7xl max-h-[90vh] overflow-y-auto rounded-[32px] shadow-sm border border-border relative z-10 flex flex-col"
              >
                <div className="sticky top-0 bg-card/80 backdrop-blur-xl border-b border-border p-6 flex items-center justify-between z-20">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                      <Edit3 className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black text-foreground">
                        Poszt Szerkesztése
                      </h3>
                      <p className="text-sm font-medium text-muted-foreground">
                        {campaignPlan.posts[editingPostIdx].topic}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {(isAdmin || ["business", "enterprise"].includes(profileData?.planId)) && (
                      <button
                        onClick={() =>
                          setChatItem({ content: editedPostContent })
                        }
                        className="p-3 hover:bg-primary/10 rounded-full transition-all text-muted-foreground hover:text-primary"
                        title="Chat az AI-val"
                      >
                        <MessageSquare className="w-6 h-6" />
                      </button>
                    )}
                    <button
                      onClick={() => handleReportErrorFromCampaign(editingPostIdx)}
                      className="p-3 hover:bg-destructive/10 rounded-full transition-all text-muted-foreground hover:text-destructive"
                      title="Hiba jelentése"
                    >
                      <AlertCircle className="w-6 h-6" />
                    </button>
                    <button
                      onClick={() => setEditingPostIdx(null)}
                      className="p-2 hover:bg-muted rounded-full transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div className="p-8 space-y-8 flex-1">
                  {/* Carousel Slides Editor */}
                  {editedPostSlides && editedPostSlides.length > 0 && (
                    <div className="space-y-6">
                      <label className="glass-label">
                        Instagram Carousel - Slide-ok szerkesztése
                      </label>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {editedPostSlides.map((slide, sIdx) => (
                          <div key={sIdx} className="bg-muted/30 rounded-3xl p-6 border border-border space-y-4">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black text-primary uppercase bg-primary/10 px-2 py-0.5 rounded-md">
                                {sIdx + 1}. Slide
                              </span>
                              {sIdx === 0 && (
                                <span className="text-[9px] font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md">
                                  BORÍTÓKÉP
                                </span>
                              )}
                            </div>

                            {/* visual preview */}
                            <div className="aspect-square bg-background rounded-2xl overflow-hidden border border-border relative group shadow-sm">
                              {slide.image ? (
                                <>
                                  <img 
                                    src={slide.image} 
                                    alt={`Slide ${sIdx + 1}`} 
                                    className="w-full h-full object-cover" 
                                    referrerPolicy="no-referrer"
                                  />
                                  {/* Overlay Layer */}
                                  <div 
                                    className="absolute inset-0 p-4 flex flex-col pointer-events-none transition-all"
                                    style={{
                                      justifyContent: slide.textPosition === 'top' ? 'flex-start' : slide.textPosition === 'bottom' ? 'flex-end' : 'center',
                                      backgroundColor: 'transparent'
                                    }}
                                  >
                                    <div style={{ textAlign: slide.textAlign || 'center' }}>
                                      <span 
                                        className="font-bold leading-tight drop-shadow-lg inline-block"
                                        style={{
                                          fontFamily: slide.fontFamily || "'Inter', sans-serif",
                                          fontSize: `${slide.fontSize || 16}px`,
                                          color: slide.textColor || '#ffffff',
                                          textShadow: '1px 1px 3px rgba(0,0,0,0.5)'
                                        }}
                                      >
                                        {slide.text}
                                      </span>
                                      {slide.description && (
                                        <p className="text-white/80 text-[10px] mt-2 font-medium leading-tight max-w-[90%] mx-auto drop-shadow-md">
                                          {slide.description}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </>
                              ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground/30">
                                  <Image className="w-8 h-8 opacity-20" />
                                </div>
                              )}

                              {/* Loading */}
                              {regeneratingSlideIdx === sIdx && (
                                <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-30 flex items-center justify-center">
                                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                                </div>
                              )}

                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                                <button 
                                  onClick={() => {
                                    const newSlides = [...editedPostSlides];
                                    newSlides[sIdx].image = null;
                                    setEditedPostSlides(newSlides);
                                  }}
                                  className="p-3 bg-card rounded-full shadow-lg"
                                >
                                  <Trash2 className="w-5 h-5 text-destructive" />
                                </button>
                              </div>
                            </div>

                            {/* Details controls - minimalist for campaign mode */}
                            <div className="space-y-3">
                              <div className="grid grid-cols-2 gap-2 pb-2 border-b border-border/50">
                                <div className="space-y-1">
                                  <label className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Betűtípus</label>
                                  <select 
                                    className="glass-input w-full text-[10px] h-8 px-1"
                                    value={slide.fontFamily || ""}
                                    onChange={(e) => {
                                      const newSlides = [...editedPostSlides];
                                      newSlides[sIdx].fontFamily = e.target.value;
                                      setEditedPostSlides(newSlides);
                                    }}
                                  >
                                    <option value="font-sans">Inter (Modern)</option>
                                    <option value="font-serif">Playfair (Elegáns)</option>
                                    <option value="font-mono">Mono (Technikai)</option>
                                    <option value="font-outfit">Outfit (Minimál)</option>
                                    <option value="font-space">Space (Tech)</option>
                                  </select>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Szín</label>
                                  <input 
                                    type="color"
                                    className="w-full h-8 p-0.5 bg-muted/30 rounded cursor-pointer border border-border/50"
                                    value={slide.textColor || "#ffffff"}
                                    onChange={(e) => {
                                      const newSlides = [...editedPostSlides];
                                      newSlides[sIdx].textColor = e.target.value;
                                      setEditedPostSlides(newSlides);
                                    }}
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                  <label className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Méret ({slide.fontSize || 24}px)</label>
                                  <input 
                                    type="range"
                                    min="12"
                                    max="64"
                                    value={slide.fontSize || 24}
                                    onChange={(e) => {
                                      const newSlides = [...editedPostSlides];
                                      newSlides[sIdx].fontSize = parseInt(e.target.value);
                                      setEditedPostSlides(newSlides);
                                    }}
                                    className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Igazítás</label>
                                  <div className="flex gap-1">
                                    <button 
                                      onClick={() => {
                                        const newSlides = [...editedPostSlides];
                                        newSlides[sIdx].textAlign = 'left';
                                        setEditedPostSlides(newSlides);
                                      }}
                                      className={`p-1.5 rounded bg-muted/50 transition-all ${slide.textAlign === 'left' ? 'text-primary ring-1 ring-primary' : ''}`}
                                    >
                                      <AlignLeft className="w-3 h-3" />
                                    </button>
                                    <button 
                                      onClick={() => {
                                        const newSlides = [...editedPostSlides];
                                        newSlides[sIdx].textAlign = 'center';
                                        setEditedPostSlides(newSlides);
                                      }}
                                      className={`p-1.5 rounded bg-muted/50 transition-all ${slide.textAlign === 'center' || !slide.textAlign ? 'text-primary ring-1 ring-primary' : ''}`}
                                    >
                                      <AlignCenter className="w-3 h-3" />
                                    </button>
                                    <button 
                                      onClick={() => {
                                        const newSlides = [...editedPostSlides];
                                        newSlides[sIdx].textAlign = 'right';
                                        setEditedPostSlides(newSlides);
                                      }}
                                      className={`p-1.5 rounded bg-muted/50 transition-all ${slide.textAlign === 'right' ? 'text-primary ring-1 ring-primary' : ''}`}
                                    >
                                      <AlignRight className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Függőleges Pozíció</label>
                                <div className="flex gap-2">
                                  {['top', 'middle', 'bottom'].map((pos) => (
                                    <button
                                      key={pos}
                                      onClick={() => {
                                        const newSlides = [...editedPostSlides];
                                        newSlides[sIdx].textPosition = pos as any;
                                        setEditedPostSlides(newSlides);
                                      }}
                                      className={`px-2 py-1 rounded text-[8px] font-bold uppercase tracking-widest transition-all ${slide.textPosition === pos || (pos === 'middle' && !slide.textPosition) ? 'bg-primary text-primary-foreground shadow-sm' : 'bg-muted/50 text-muted-foreground hover:bg-muted'}`}
                                    >
                                      {pos === 'top' ? 'Fent' : pos === 'middle' ? 'Középen' : 'Lent'}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Felirat a képen</label>
                                <input 
                                  type="text"
                                  value={slide.text}
                                  onChange={(e) => {
                                    const newSlides = [...editedPostSlides];
                                    newSlides[sIdx].text = e.target.value;
                                    setEditedPostSlides(newSlides);
                                  }}
                                  className="glass-input w-full text-[11px] h-9"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Rövid leírás (Slide caption)</label>
                                <textarea 
                                  value={slide.description || ""}
                                  onChange={(e) => {
                                    const newSlides = [...editedPostSlides];
                                    newSlides[sIdx].description = e.target.value;
                                    setEditedPostSlides(newSlides);
                                  }}
                                  className="glass-input w-full text-[11px] h-14 resize-none"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">Kép Prompt</label>
                                <textarea 
                                  value={slide.imagePrompt || ""}
                                  onChange={(e) => {
                                    const newSlides = [...editedPostSlides];
                                    newSlides[sIdx].imagePrompt = e.target.value;
                                    setEditedPostSlides(newSlides);
                                  }}
                                  className="glass-input w-full text-[10px] h-14 resize-none"
                                />
                              </div>
                              
                              <button
                                disabled={regeneratingSlideIdx !== null || isGenerating}
                                onClick={async () => {
                                  if (!profileData || profileData.credits < 1) {
                                    toast.error("Nincs elég kredited!");
                                    return;
                                  }
                                  setRegeneratingSlideIdx(sIdx);
                                  try {
                                    const url = await generateAIImage(slide.imagePrompt, "1:1");
                                    if (url) {
                                      const newSlides = [...editedPostSlides];
                                      newSlides[sIdx].image = url;
                                      setEditedPostSlides(newSlides);
                                      
                                      // Credit handling
                                      if (auth.currentUser) {
                                        const costResult = {
                                          total_cost: 1,
                                          base_cost: 0,
                                          additional_cost: 1,
                                          regeneration_cost: 1,
                                          breakdown: [{ item: "Slide kép újragenerálás", credits: 1 }]
                                        };
                                        await deductCredits(auth.currentUser.uid, costResult, {
                                          description: "Slide kép újragenerálás",
                                          thumbnail: url
                                        });
                                      }
                                      toast.success("Slide kép újragenerálva!");
                                    }
                                  } catch (e) {
                                    toast.error("Hiba a generálás során.");
                                  } finally {
                                    setRegeneratingSlideIdx(null);
                                  }
                                }}
                                className="w-full flex items-center justify-center gap-2 py-2 bg-primary/10 text-primary rounded-xl text-[10px] font-black uppercase tracking-tight hover:bg-primary/20 transition-all active:scale-95 disabled:opacity-50"
                              >
                                {regeneratingSlideIdx === sIdx ? <Loader2 className="w-3 h-3 animate-spin"/> : <Sparkles className="w-3 h-3"/>}
                                Újragenerálás
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <label className="glass-label">
                      Szövegtörzs
                    </label>
                    <div className="quill-editor-container h-[600px]">
                      <ReactQuill
                        theme="snow"
                        value={editedPostContent}
                        onChange={(val) => {
                          setEditedPostContent(val);
                          setIsDirty(true);
                        }}
                        className="h-full"
                        modules={{
                          toolbar: [
                            [{ header: [1, 2, 3, false] }],
                            ["bold", "italic", "underline", "strike"],
                            [{ list: "ordered" }, { list: "bullet" }],
                            ["link", "clean"],
                          ],
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div className="sticky bottom-0 bg-card/80 backdrop-blur-xl border-t border-border p-6 flex justify-end gap-4 z-20">
                  <button
                    onClick={handleEditModalClose}
                    className="px-6 py-3 font-bold text-muted-foreground hover:bg-muted rounded-xl transition-colors"
                  >
                    Mégse
                  </button>
                  <button
                    onClick={() => {
                      if (editingPostIdx !== null && campaignPlan) {
                        const updatedPosts = [...campaignPlan.posts];
                        updatedPosts[editingPostIdx].content = editedPostContent;
                        if (editedPostSlides) {
                          updatedPosts[editingPostIdx].slides = editedPostSlides;
                          // CRITICAL BUG FIX (Bug 1): If the first slide image changed, update the main post imageUrl too
                          if (editedPostSlides[0]?.image) {
                             updatedPosts[editingPostIdx].imageUrl = editedPostSlides[0].image;
                          }
                        }
                        setCampaignPlan({
                          ...campaignPlan,
                          posts: updatedPosts,
                        });
                        setEditingPostIdx(null);
                        setEditedPostSlides(null);
                        toast.success("Poszt sikeresen frissítve!");
                      }
                    }}
                    className="glass-btn-primary px-8 py-3 flex items-center gap-2 active:scale-95"
                  >
                    <Save className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            </div>,
            document.body,
          )}
      </AnimatePresence>

      {/* Individual Schedule Modal */}
      <AnimatePresence>
        {schedulingPostIdx !== null &&
          createPortal(
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                onClick={() => setSchedulingPostIdx(null)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-card w-full max-w-md rounded-[32px] shadow-sm border border-border relative z-10 p-8"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-foreground">
                      Poszt Időzítése
                    </h3>
                    <p className="text-sm font-medium text-muted-foreground">
                      Válaszd ki a közzététel időpontját
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="glass-label">
                      Dátum és idő
                    </label>
                    <input
                      type="datetime-local"
                      value={individualScheduleDate}
                      onChange={(e) =>
                        setIndividualScheduleDate(e.target.value)
                      }
                      className="w-full bg-muted/50 border border-border rounded-2xl px-6 py-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium text-foreground"
                    />
                  </div>

                  <div className="flex gap-4 pt-2">
                    <button
                      onClick={() => setSchedulingPostIdx(null)}
                      className="flex-1 px-6 py-4 font-bold text-muted-foreground hover:bg-muted rounded-2xl transition-colors"
                    >
                      Mégse
                    </button>
                    <button
                      onClick={handleIndividualSchedule}
                      disabled={isIndividualScheduling}
                      className="glass-btn-primary flex-1 py-4 flex items-center justify-center gap-2 active:scale-95"
                    >
                      {isIndividualScheduling ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Clock className="w-5 h-5" />
                      )}
                      Időzítés
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>,
            document.body,
          )}
      </AnimatePresence>

      {/* Schedule Modal */}
      <AnimatePresence>
        {isScheduleModalOpen &&
          createPortal(
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                onClick={() => setIsScheduleModalOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-card w-full max-w-md rounded-[32px] shadow-2xl border border-border relative z-10 p-8"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-foreground">
                      Kampány Időzítése
                    </h3>
                    <p className="text-sm font-medium text-muted-foreground">
                      Válaszd ki a kezdő dátumot
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="glass-label">
                      Kezdő dátum és idő
                    </label>
                    <input
                      type="datetime-local"
                      value={campaignStartDate}
                      onChange={(e) => setCampaignStartDate(e.target.value)}
                      className="w-full bg-muted/50 border border-border rounded-2xl px-6 py-4 text-sm focus:ring-4 focus:ring-primary/10 outline-none transition-all font-medium text-foreground"
                    />
                  </div>

                  <div className="p-4 bg-primary/5 rounded-2xl border border-primary/10">
                    <p className="text-xs text-primary font-medium leading-relaxed">
                      A kampány posztjai a generált ütemterv alapján (Nap 1, Nap
                      2, stb.) lesznek kiosztva a választott kezdő dátumtól
                      kezdődően.
                    </p>
                  </div>

                  <div className="flex gap-4 pt-2">
                    <button
                      onClick={() => setIsScheduleModalOpen(false)}
                      className="flex-1 px-6 py-4 font-bold text-muted-foreground hover:bg-muted rounded-2xl transition-colors"
                    >
                      Mégse
                    </button>
                    <button
                      onClick={handleScheduleCampaign}
                      disabled={isScheduling}
                      className="glass-btn-primary flex-1 py-4 flex items-center justify-center gap-2 active:scale-95"
                    >
                      {isScheduling ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Clock className="w-5 h-5" />
                      )}
                      Időzítés
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>,
            document.body,
          )}
      </AnimatePresence>

      {/* Chat Modal */}
      {chatItem && (
        <ChatModal
          isOpen={!!chatItem}
          onClose={() => setChatItem(null)}
          postContent={chatItem.content}
          onUpdateContent={(newContent) => {
            setEditedPostContent(newContent);
            setChatItem({ content: newContent });
          }}
        />
      )}
      <ImageModal
        isOpen={!!enlargedImage}
        onClose={() => setEnlargedImage(null)}
        imageUrl={enlargedImage || ""}
      />
      {isWarningModalOpen && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsWarningModalOpen(false)}
            className="absolute inset-0 bg-background/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-full max-w-md bg-card border border-border rounded-[32px] shadow-2xl p-6"
          >
            <h3 className="text-lg font-bold text-foreground mb-2">
              Platform nincs összekapcsolva
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              A{" "}
              {warningPlatform === "instagram"
                ? "Instagram"
                : warningPlatform === "linkedin"
                  ? "LinkedIn"
                  : warningPlatform === "facebook"
                    ? "Facebook"
                    : "WordPress"}{" "}
              fiókod jelenleg nincs összekapcsolva. Kérlek kapcsold össze a
              fiókodat a brand profilod beállításaiban, hogy használhasd ezt a
              platformot.
            </p>
            <Button
              onClick={() => setIsWarningModalOpen(false)}
              className="w-full rounded-xl font-bold"
            >
              Értem
            </Button>
          </motion.div>
        </div>
      )}
      <BrandProfileSelectorModal
        isOpen={isBrandSelectorOpen}
        onClose={() => setIsBrandSelectorOpen(false)}
      />
    </div>
  </div>
</div>
);
}
