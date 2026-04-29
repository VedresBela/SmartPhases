/**
 * @interface PreparedContentViewModel
 * Derived presentation model used by UI previews, clipboard, and save logic.
 * Ensures consistent rendering across all layers.
 */
export interface PreparedContentViewModel {
  title: string;
  rawContent: string;
  markdownContent?: string;
  renderedHtml?: string;
  plainTextContent: string;
  caption: string;
  plainTextCaption: string;
  hashtags: string[];
  slides: {
    title: string;
    text: string;
    plainText: string;
    renderedHtml?: string;
    imagePrompt?: string;
    image?: string;
    textPosition?: 'top' | 'center' | 'bottom';
    fontFamily?: string;
    textColor?: string;
    fontSize?: number;
    textAlign?: 'left' | 'center' | 'right';
    description?: string;
  }[];
  variations: {
    title: string;
    content: string;
    plainTextContent: string;
    caption: string;
    plainTextCaption: string;
  }[];
  seo?: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
  };
  sources: string[];
}

export type Platform = 'facebook' | 'instagram' | 'linkedin' | 'wordpress';

export interface BrandKit extends StyleProfile {
  id: string;
  name: string;
  industry?: string;
  color?: string;
  isDefault?: boolean;
  createdAt?: number;
  // Platform connections
  igConnected?: boolean;
  liConnected?: boolean;
  fbConnected?: boolean;
  wpConnected?: boolean;
  postStats?: { [key in Platform]?: number };
  campaigns?: string[];
}

export interface StyleProfile {
  tone: string;
  address: string;
  forbiddenWords: string[];
  targetAudience?: string;
  customInstructions?: string;
  // Complex Style Profile Fields
  styleRatios?: Record<string, number>;
  topStyles?: string[];
  executiveSummary?: string;
  combinedDescription?: string;
  structuralGuidelines?: string;
  linguisticGuidelines?: string;
  brandGuidelines?: string;
  samplePrompts?: string[];
  sampleText?: string;
  questionnaireAnswers?: Record<number, string>;
  // Instagram specific
  igEmojiIntensity?: 'none' | 'low' | 'high';
  igHashtagStrategy?: 'none' | 'minimal' | 'standard' | 'aggressive';
  igLineLength?: 'short' | 'medium' | 'long';
  igSampleText?: string;
  // LinkedIn specific
  liTone?: 'professional' | 'educational' | 'thought-leader';
  liFormat?: 'plain' | 'bulleted' | 'emoji-structured';
  liLength?: 'short' | 'medium' | 'long';
  liSampleText?: string;
  // Facebook specific
  fbTone?: 'friendly' | 'community' | 'sales';
  fbEmojis?: 'none' | 'limited' | 'frequent';
  fbEngagement?: 'question' | 'cta' | 'none';
  fbSampleText?: string;
  // WordPress specific
  wpStyle?: 'blog' | 'corporate' | 'article';
  wpSeo?: 'basic' | 'strong';
  wpParagraphLength?: 'short' | 'long';
  wpSampleText?: string;
}

export interface HashtagGroup {
  low: string[];
  medium: string[];
  high: string[];
}

export interface SEOScore {
  score: number;
  suggestions: string[];
}

export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'checkbox' | 'number' | 'multiselect' | 'url' | 'boolean';
  options?: { label: string; value: string | number }[];
  placeholder?: string;
  required?: boolean;
  condition?: (data: any) => boolean;
  help?: string;
}

export interface PostType {
  id: string;
  label: string;
  fields: FormField[];
  tip?: string;
}

export interface PlatformConfig {
  id: Platform;
  label: string;
  icon: string;
  color?: string;
  postTypes: PostType[];
}

export interface CarouselSlide {
  id: string;
  text: string;
  description?: string;
  imagePrompt: string;
  image?: string | null;
  fontFamily?: string;
  fontSize?: number;
  textColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  textPosition?: 'top' | 'middle' | 'bottom';
  overlayOpacity?: number;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  company?: string;
  credits: number;
  packageCredits?: number;
  status: string;
  role: 'user' | 'admin';
  packageId?: string;
  isAdmin?: boolean;
  isBugAdmin?: boolean;
  styleProfile?: StyleProfile;
  unlockedBadges?: { id: string; unlockedAt: string }[];
  postStats?: { [key in Platform]?: number };
  createdAt?: any;
  lastLogin?: any;
}

export interface Ticket {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  subject: string;
  message: string;
  platform?: Platform | null;
  postType?: string | null;
  status: 'open' | 'in_progress' | 'closed';
  createdAt: any;
  updatedAt: any;
  messages: {
    id: string;
    senderId: string;
    senderRole: 'user' | 'admin';
    content: string;
    createdAt: any;
  }[];
}

export interface Transaction {
  id: string;
  userId: string;
  userEmail: string;
  type: 'purchase' | 'usage' | 'refund' | 'bonus';
  amount: number; // Positive for purchase/bonus, negative for usage
  price?: string;
  description: string;
  createdAt: any;
}

export interface GeneratedContent {
  id: string;
  platform: Platform;
  type: string;
  content: string;
  title?: string;
  image?: string | null;
  images?: string[];
  imageUrl?: string | null;
  titleSnippet?: string;
  slides?: CarouselSlide[];
  hashtags?: HashtagGroup;
  seo?: SEOScore;
  createdAt: string;
  status: 'piszkozat' | 'időzítve' | 'posztolva' | 'draft' | 'approved' | 'published';
  scheduledAt?: string;
  publishedAt?: string;
  formData?: any;
  creditCost?: number;
  brandKitId?: string;
  brandKitName?: string;
  isCampaignPost?: boolean;
  campaignTitle?: string;
  adminEdited?: boolean;
  editedByAdminAt?: string;
  researchContent?: string;
  researchSources?: string[];
  userId?: string;
  sourceContent?: string;
  normalizedData?: NormalizedFormData;
  rawResponse?: NormalizedAIResponse;
}

/**
 * @interface ContentPackage
 * Unified content representation to ensure consistency across rendering, editing and clipboard.
 */
export interface ContentPackage {
  markdown: string;   // Source of truth for editing
  html: string;       // Prepared for visual preview
  plain: string;      // Stripped of formatting for clipboard
}

/**
 * @interface NormalizedFormData
 * Canonical schema for all content generation forms.
 * Unifies previous inconsistencies (image_source, audience_role, etc.)
 */
export interface NormalizedFormData {
  // Core Identity
  topic: string;
  targetAudience: string; // Unifies: audience, target_audience, offer_for_whom, audience_role
  keywords: string[];     // Unifies: keywords, primary_keywords
  goal: string;         // Unifies: content_goal, caption_goal, carousel_goal, etc.
  
  // Content Parameters
  industry?: string;
  tone?: string;
  length?: 'short' | 'medium' | 'long' | string;
  language?: string;
  
  // Image Configuration
  imageSource: 'none' | 'upload' | 'ai' | 'library' | 'existing';
  imagePrompt?: string;
  aspectRatio?: string;
  
  // Research & Sources
  sharedLink?: string;  // Unifies: shared_link, url, link
  sourceText?: string;
  
  // Features
  abTesting: boolean;
  seoOptimization: boolean;
  
  // Catch-all for platform-specific fields not yet unified
  metadata: Record<string, any>;
}

/**
 * @interface AIContentResponse
 * Strict schema for raw AI generated content.
 */
export interface AIContentResponse {
  title: string;
  content: string;
  caption: string;
  hashtags: string[];
  slides?: {
    title: string;
    text: string;
    image?: string;
  }[];
  variations?: {
    title: string;
    content: string;
    caption: string;
  }[];
  seo?: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
  };
  sources?: string[];
}

/**
 * @interface NormalizedAIResponse
 * Canonical schema for AI generated content used across the app.
 */
export interface NormalizedAIResponse extends AIContentResponse {
  markdown?: string;     // Non-html version for editing (derived or secondary source)
  research?: {
    findings: string;
    sources: string[];
  };
}

export interface CampaignPost {
  platform: Platform;
  count: number;
  selected: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  topic: string;
  targetAudience: string;
  goal: string;
  posts: GeneratedContent[];
  createdAt: string;
}
