export type CampaignType = 'brand_awareness' | 'product_launch' | 'promotion' | 'lead_gen' | 'education' | 'trust' | 'engagement' | 'retention' | 'winback';
export type LifecycleStage = 'awareness' | 'consideration' | 'conversion' | 'retention' | 'winback';
export type RelationshipToBrand = 'cold' | 'warm' | 'customer' | 'inactive';
export type OfferType = 'product' | 'service' | 'info_product' | 'event' | 'discount' | 'bundle';
export type ChannelName = 'facebook' | 'instagram' | 'linkedin' | 'email' | 'blog' | 'ads' | 'other';
export type ContentFormat = 'post' | 'story' | 'reel' | 'video' | 'article' | 'ad_copy';
export type TimelinePhase = 'pre_launch' | 'live' | 'post_campaign';

export interface CampaignTemplate {
  id?: string;
  campaign_id?: string;
  name: string;
  type: CampaignType;
  lifecycle_stage: LifecycleStage;
  goal: string;
  kpis: string[];
  brand: {
    name: string;
    industry: string;
    positioning: string;
    values: string[];
    tone_of_voice: string;
  };
  audience: {
    segment_name: string;
    description: string;
    relationship_to_brand: RelationshipToBrand;
    pain_points: string[];
    desires: string[];
    objections: string[];
  };
  offer: {
    name: string;
    description: string;
    offer_type: OfferType;
    promise: string;
    key_benefits: string[];
    proof_points: string[];
  };
  messaging: {
    big_idea: string;
    primary_message: string;
    secondary_messages: string[];
    cta: string;
  };
  channels: {
    name: ChannelName;
    content_formats: ContentFormat[];
    posting_frequency: string;
  }[];
  timeline: {
    start_date: string;
    end_date: string;
    phases: {
      name: TimelinePhase;
      description: string;
    }[];
  };
  constraints: {
    budget_hint: string;
    legal_constraints: string;
    other_constraints: string;
  };
  createdAt?: any;
  updatedAt?: any;
}

export interface ContentVariation {
  channel: string;
  format: string;
  angle: string;
  copy: string;
  note?: string;
}

export interface CampaignGenerationResponse {
  campaign: CampaignTemplate;
  content_variations: ContentVariation[];
}
