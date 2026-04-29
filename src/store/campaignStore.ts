import { create } from 'zustand';
import { Platform } from '../types';
import { CampaignTemplate } from '../types/campaign';

export interface CampaignPlan {
  title: string;
  summary: string;
  campaignId?: string;
  researchData?: any;
  posts: {
    id?: string;
    platform: Platform;
    type: string;
    date: string;
    topic: string;
    content: string;
    imagePrompt?: string;
    imageUrl?: string | null;
    slides?: any[];
  }[];
}

interface CampaignState {
  campaignData: Partial<CampaignTemplate>;
  platforms: Record<Platform, boolean>;
  duration: string;
  campaignPlan: CampaignPlan | null;
  platformDistribution: Record<Platform, number>;
  editingPostIdx: number | null;
  editedPostContent: string;
  editedPostSlides: any[] | null;
  imageSource: 'ai' | 'upload' | 'none';
  campaignImages: string[];
  wantsResearch: boolean;
  
  setCampaignData: (data: Partial<CampaignTemplate>) => void;
  setPlatforms: (platforms: Record<Platform, boolean>) => void;
  setDuration: (duration: string) => void;
  setCampaignPlan: (plan: CampaignPlan | null) => void;
  setPlatformDistribution: (dist: Record<Platform, number>) => void;
  setEditingPostIdx: (idx: number | null) => void;
  setEditedPostContent: (content: string) => void;
  setEditedPostSlides: (slides: any[] | null) => void;
  setImageSource: (source: 'ai' | 'upload' | 'none') => void;
  setCampaignImages: (images: string[]) => void;
  setWantsResearch: (wants: boolean) => void;
  updatePlatformDistribution: (platform: Platform, delta: number, totalPosts: number) => void;
  togglePlatform: (platform: Platform) => void;
}

const defaultCampaignData: Partial<CampaignTemplate> = {
  name: '',
  type: 'brand_awareness',
  lifecycle_stage: 'awareness',
  goal: '',
  kpis: [],
  brand: {
    name: '',
    industry: '',
    positioning: '',
    values: [],
    tone_of_voice: ''
  },
  audience: {
    segment_name: '',
    description: '',
    relationship_to_brand: 'cold',
    pain_points: [],
    desires: [],
    objections: []
  },
  offer: {
    name: '',
    description: '',
    offer_type: 'product',
    promise: '',
    key_benefits: [],
    proof_points: []
  },
  messaging: {
    big_idea: '',
    primary_message: '',
    secondary_messages: [],
    cta: ''
  }
};

export const useCampaignStore = create<CampaignState>((set) => ({
  campaignData: defaultCampaignData,
  platforms: {
    facebook: false,
    instagram: false,
    linkedin: false,
    wordpress: false
  },
  duration: '1_week',
  campaignPlan: null,
  platformDistribution: {} as Record<Platform, number>,
  editingPostIdx: null,
  editedPostContent: '',
  editedPostSlides: null,
  imageSource: 'ai',
  campaignImages: [],
  wantsResearch: false,
  setCampaignData: (data) => set((state) => ({ campaignData: { ...state.campaignData, ...data } })),
  setPlatforms: (platforms) => set({ platforms }),
  setDuration: (duration) => set({ duration }),
  setCampaignPlan: (plan) => set({ campaignPlan: plan }),
  setPlatformDistribution: (dist) => set({ platformDistribution: dist }),
  setEditingPostIdx: (idx) => set({ editingPostIdx: idx }),
  setEditedPostContent: (content) => set({ editedPostContent: content }),
  setEditedPostSlides: (slides) => set({ editedPostSlides: slides }),
  setImageSource: (source) => set({ imageSource: source }),
  setCampaignImages: (images) => set({ campaignImages: images }),
  setWantsResearch: (wants) => set({ wantsResearch: wants }),
  updatePlatformDistribution: (platform, delta, totalPosts) => set((state) => {
    const currentCount = state.platformDistribution[platform] || 0;
    const newCount = currentCount + delta;
    
    if (newCount < 0) return state;
    
    const totalCurrent = Object.values(state.platformDistribution).reduce((a: number, b: number) => a + (b as number), 0);
    const totalNew = (totalCurrent as number) + delta;
    
    if (totalNew > totalPosts) return state;
    
    return {
      platformDistribution: {
        ...state.platformDistribution,
        [platform]: newCount
      }
    };
  }),
  togglePlatform: (platform: Platform) => set((state) => ({
    platforms: {
      ...state.platforms,
      [platform]: !state.platforms[platform]
    }
  })),
}));
