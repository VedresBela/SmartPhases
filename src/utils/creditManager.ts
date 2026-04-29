import { auth } from '../firebase/firebase';
import axios from 'axios';

export type CreditTransactionStatus =
  | "initiated"
  | "reserved"
  | "finalized"
  | "rolled_back"
  | "failed";

export interface CreditBreakdownItem {
  item: string;
  credits: number;
}

export interface CreditCostResult {
  base_cost: number;
  additional_cost: number;
  regeneration_cost: number;
  total_cost: number;
  breakdown: CreditBreakdownItem[];
}

export const PRICING = {
  BASE: {
    facebook: 3,
    instagram_general: 3,
    instagram_carousel: 5,
    linkedin_short: 5,
    linkedin_expert: 10,
    wordpress_outline: 10,
    wordpress_full: 30,
    campaign_base: 15,
  },
  ADDITIONAL: {
    ai_image: 5,
    ai_image_carousel_per_slide: 5,
    ab_testing: 2,
    seo_optimization: 1,
  },
  REGENERATION: {
    text: 1,
    carousel_slide_image: 2,
    cover_image: 3,
    general_image: 5,
    campaign_full: 10,
  }
};

export function calculateCredits(params: {
  platform: string;
  postTypeId: string;
  formData: any;
  isRegeneration?: boolean;
  regenerationType?: 'text' | 'carousel_slide_image' | 'cover_image' | 'general_image' | 'campaign_full';
  isFullCampaign?: boolean;
}): CreditCostResult {
  let base_cost = 0;
  let additional_cost = 0;
  let regeneration_cost = 0;
  const breakdown: CreditBreakdownItem[] = [];

  // 1. BASE COST
  if (!params.isRegeneration) {
    if (params.isFullCampaign) {
      base_cost = PRICING.BASE.campaign_base;
      breakdown.push({ item: "Full campaign generation (base)", credits: base_cost });
    } else {
      const platform = params.platform.toLowerCase();
      const ptId = params.postTypeId;

      if (platform === 'facebook') {
        base_cost = PRICING.BASE.facebook;
        breakdown.push({ item: "Facebook poszt tervezése", credits: base_cost });
      } else if (platform === 'instagram') {
        if (ptId === 'ig_carousel') {
          base_cost = PRICING.BASE.instagram_carousel;
          breakdown.push({ item: "Instagram Carousel (lapozható) tervezése", credits: base_cost });
        } else {
          base_cost = PRICING.BASE.instagram_general;
          breakdown.push({ item: "Instagram poszt tervezése", credits: base_cost });
        }
      } else if (platform === 'linkedin') {
        if (ptId === 'li_expert') {
          base_cost = PRICING.BASE.linkedin_expert;
          breakdown.push({ item: "LinkedIn szakértői cikk tervezése", credits: base_cost });
        } else {
          base_cost = PRICING.BASE.linkedin_short;
          breakdown.push({ item: "LinkedIn rövid poszt tervezése", credits: base_cost });
        }
      } else if (platform === 'wordpress') {
        if (ptId === 'wp_full') {
          base_cost = PRICING.BASE.wordpress_full;
          breakdown.push({ item: "WordPress teljes cikk tervezése", credits: base_cost });
        } else {
          base_cost = PRICING.BASE.wordpress_outline;
          breakdown.push({ item: "WordPress vázlat tervezése", credits: base_cost });
        }
      }
    }
  }

  // 2. ADDITIONAL FEATURES
  const wantsAIImage = params.formData.imageSource === 'ai' || params.formData.image_source === 'ai_generate';
  
  if (wantsAIImage) {
    if (params.platform === 'instagram' && params.postTypeId === 'ig_carousel') {
      const slidesCount = parseInt(params.formData.slides_count || params.formData.slidesCount || "3");
      const cost = slidesCount * PRICING.ADDITIONAL.ai_image_carousel_per_slide;
      additional_cost += cost;
      breakdown.push({ item: `AI képgenerálás (Carousel - ${slidesCount} oldal)`, credits: cost });
    } else {
      additional_cost += PRICING.ADDITIONAL.ai_image;
      breakdown.push({ item: "AI képgenerálás", credits: PRICING.ADDITIONAL.ai_image });
    }
  }

  if (params.formData.abTesting) {
    additional_cost += PRICING.ADDITIONAL.ab_testing;
    breakdown.push({ item: "A/B tesztelés (+2 variáció)", credits: PRICING.ADDITIONAL.ab_testing });
  }

  if (params.formData.seoOptimization) {
    additional_cost += PRICING.ADDITIONAL.seo_optimization;
    breakdown.push({ item: "SEO optimalizálás", credits: PRICING.ADDITIONAL.seo_optimization });
  }

  // 3. REGENERATIONS
  if (params.isRegeneration && params.regenerationType) {
    const type = params.regenerationType;
    regeneration_cost = PRICING.REGENERATION[type];
    
    let label = "Újragenerálás";
    switch(type) {
      case 'text': label = "Szöveg újragenerálása"; break;
      case 'carousel_slide_image': label = "Carousel oldal kép újragenerálása"; break;
      case 'cover_image': label = "Borítókép újragenerálása"; break;
      case 'general_image': label = "Kép újragenerálása"; break;
      case 'campaign_full': label = "Teljes kampány újragenerálása"; break;
    }
    breakdown.push({ item: label, credits: regeneration_cost });
  }

  return {
    base_cost,
    additional_cost,
    regeneration_cost,
    total_cost: base_cost + additional_cost + regeneration_cost,
    breakdown
  };
}

/**
 * RESERVES credits via BACKEND API
 */
export async function reserveCredits(
  uid: string,
  costResult: CreditCostResult,
  options: {
    description: string;
    platform?: string;
    thumbnail?: string | null;
  }
): Promise<{ success: boolean; message: string; reservationId?: string }> {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("Be kell jelentkezned.");
    if (user.uid !== uid) throw new Error("Érvénytelen felhasználó.");

    const idToken = await user.getIdToken(true);
    const response = await axios.post('/api/credits/reserve', {
      costResult,
      metadata: options
    }, {
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${idToken}` 
      }
    });

    if (response.data.success) {
      return { 
        success: true, 
        message: "Kreditek lefoglalva.", 
        reservationId: response.data.reservationId 
      };
    } else {
      throw new Error(response.data.error || "Foglalás sikertelen");
    }
  } catch (error: any) {
    console.error("Reservation failed:", error);
    const apiError = error.response?.data?.error || error.message;
    return { success: false, message: apiError || "Foglalás sikertelen" };
  }
}

/**
 * FINALIZES a credit reservation via BACKEND API
 */
export async function finalizeCredits(
  uid: string,
  reservationId: string,
  actualCostResult?: number | CreditCostResult,
  options?: {
    thumbnail?: string | null;
    isCampaign?: boolean;
    campaignId?: string;
    description?: string;
  }
): Promise<{ success: boolean; message: string }> {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("Be kell jelentkezned.");
    if (user.uid !== uid) throw new Error("Érvénytelen felhasználó.");

    const idToken = await user.getIdToken(true);
    const response = await axios.post('/api/credits/finalize', {
      reservationId,
      actualCostResult,
      options
    }, {
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${idToken}` 
      }
    });

    if (response.data.success) {
      return { success: true, message: "Tranzakció véglegesítve." };
    } else {
      throw new Error(response.data.error || "Véglegesítés sikertelen");
    }
  } catch (error: any) {
    console.error("Finalization failed:", error);
    const apiError = error.response?.data?.error || error.message;
    return { success: false, message: apiError || "Véglegesítés sikertelen" };
  }
}

/**
 * ROLLS BACK a credit reservation via BACKEND API
 */
export async function rollbackCredits(
  uid: string,
  reservationId: string,
  reason: string = "Generálás sikertelen"
): Promise<{ success: boolean; message: string }> {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("Be kell jelentkezned.");
    if (user.uid !== uid) throw new Error("Érvénytelen felhasználó.");

    const idToken = await user.getIdToken(true);
    const response = await axios.post('/api/credits/refund', {
      reservationId,
      reason
    }, {
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${idToken}` 
      }
    });

    if (response.data.success) {
      return { success: true, message: "Kreditek visszatérítve." };
    } else {
      throw new Error(response.data.error || "Visszavonás sikertelen");
    }
  } catch (error: any) {
    console.error("Rollback failed:", error);
    const apiError = error.response?.data?.error || error.message;
    return { success: false, message: apiError || "Visszavonás sikertelen" };
  }
}

/**
 * LEGACY: Deducts credits immediately
 */
export async function deductCredits(
  uid: string, 
  costResult: CreditCostResult, 
  options?: { 
    description: string; 
    platform?: string;
    thumbnail?: string | null;
  }
): Promise<{ success: boolean; message: string }> {
  const result = await reserveCredits(uid, costResult, options || { description: "Kredit felhasználás" });
  if (result.success && result.reservationId) {
    return await finalizeCredits(uid, result.reservationId);
  }
  return { success: result.success, message: result.message };
}
