import { NormalizedFormData, BrandKit } from "../types";

/**
 * Normalizes raw form data from various platform-specific forms into a canonical schema.
 * This ensures that downstream systems (AI prompts, image generation, etc.)
 * can rely on a deterministic object structure.
 */
export function normalizeFormData(
  rawFormData: Record<string, any>,
  activeBrandKit?: BrandKit | null,
): NormalizedFormData {
  // 1. Topic normalization
  const topic =
    rawFormData.topic ||
    rawFormData.main_topic ||
    rawFormData.article_topic ||
    rawFormData.product_name ||
    rawFormData.event_name ||
    rawFormData.news_topic ||
    "";

  // 2. Audience normalization
  const targetAudience =
    rawFormData.targetAudience ||
    rawFormData.audience ||
    rawFormData.target_audience ||
    rawFormData.offer_for_whom ||
    rawFormData.audience_role ||
    activeBrandKit?.targetAudience ||
    "";

  // 3. Keywords normalization
  let keywords: string[] = [];
  const rawKeywords =
    rawFormData.keywords ||
    rawFormData.primary_keywords ||
    rawFormData.tags ||
    "";

  if (Array.isArray(rawKeywords)) {
    keywords = rawKeywords.filter(Boolean).map(String);
  } else if (typeof rawKeywords === "string" && rawKeywords.trim()) {
    keywords = rawKeywords
      .split(/,|\n/)
      .map((k) => k.trim())
      .filter(Boolean);
  }

  // 4. Goal normalization
  const goal =
    rawFormData.goal ||
    rawFormData.content_goal ||
    rawFormData.caption_goal ||
    rawFormData.carousel_goal ||
    rawFormData.post_goal ||
    rawFormData.objective ||
    "";

  // 5. Image Configuration
  const imageSource =
    rawFormData.imageSource || rawFormData.image_source || "ai";
  const imagePrompt = rawFormData.imagePrompt || rawFormData.image_description || "";
  const aspectRatio = rawFormData.aspectRatio || rawFormData.aspect_ratio || "1:1";

  // 6. Research & Sources
  const sharedLink =
    rawFormData.sharedLink ||
    rawFormData.shared_link ||
    rawFormData.url ||
    rawFormData.link ||
    "";
  const sourceText = rawFormData.sourceText || rawFormData.context_text || "";

  // 7. Core Parameters
  const industry = rawFormData.industry || "";
  const tone = rawFormData.tone || rawFormData.style_tone || activeBrandKit?.tone || "";
  const length = rawFormData.length || rawFormData.content_length || "medium";
  const language = rawFormData.language || "Hungarian";

  // 8. Features
  const abTesting = !!(rawFormData.abTesting || rawFormData.ab_testing);
  const seoOptimization = !!(rawFormData.seoOptimization || rawFormData.seo_optimization);

  // 9. Collect everything else as metadata to prevent data loss
  const unifiedKeys = [
    "topic", "main_topic", "article_topic", "product_name", "event_name", "news_topic",
    "targetAudience", "audience", "target_audience", "offer_for_whom", "audience_role",
    "keywords", "primary_keywords", "tags",
    "goal", "content_goal", "caption_goal", "carousel_goal", "post_goal", "objective",
    "imageSource", "image_source", "imagePrompt", "image_description", "aspectRatio", "aspect_ratio",
    "sharedLink", "shared_link", "url", "link", "sourceText", "context_text",
    "industry", "tone", "style_tone", "length", "content_length", "language",
    "abTesting", "ab_testing", "seoOptimization", "seo_optimization"
  ];

  const metadata: Record<string, any> = {};
  Object.keys(rawFormData).forEach(key => {
    if (!unifiedKeys.includes(key)) {
      metadata[key] = rawFormData[key];
    }
  });

  return {
    topic,
    targetAudience,
    keywords,
    goal,
    industry,
    tone,
    length,
    language,
    imageSource: imageSource as any,
    imagePrompt,
    aspectRatio,
    sharedLink,
    sourceText,
    abTesting,
    seoOptimization,
    metadata
  };
}
