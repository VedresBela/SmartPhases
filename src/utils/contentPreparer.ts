import { AIContentResponse, PreparedContentViewModel, ContentPackage } from "../types";
import { createContentPackage, stripHtml } from "./contentRenderer";

/**
 * Transforms a raw AI response into a structured view model for the UI.
 * This ensures that parsing only happens once and all consumers use a consistent shape.
 */
export function prepareContentForPreview(
  response: AIContentResponse,
  platform?: string
): PreparedContentViewModel {
  // 1. Process Main Content
  const contentPkg = createContentPackage(response.content || "");
  const captionPkg = createContentPackage(response.caption || "");

  // 2. Process Slides (Carousel)
  const slides = (response.slides || []).map(slide => {
    // If it's a slide, the 'text' is usually the main slide content
    const slidePkg = createContentPackage(slide.text || "");
    return {
      title: slide.title || "",
      text: slide.text || "",
      plainText: slidePkg.plain,
      renderedHtml: slidePkg.html,
      imagePrompt: slide.image || "",
      image: "", // To be filled by image generator if needed
    };
  });

  // 3. Process Variations (A/B Testing)
  const variations = (response.variations || []).map(v => {
    const vContentPkg = createContentPackage(v.content || "");
    const vCaptionPkg = createContentPackage(v.caption || "");
    return {
      title: v.title || "",
      content: v.content || "",
      plainTextContent: vContentPkg.plain,
      caption: v.caption || "",
      plainTextCaption: vCaptionPkg.plain,
    };
  });

  return {
    title: response.title || "",
    rawContent: response.content || "",
    markdownContent: contentPkg.markdown,
    renderedHtml: contentPkg.html,
    plainTextContent: contentPkg.plain,
    caption: response.caption || "",
    plainTextCaption: captionPkg.plain,
    hashtags: Array.isArray(response.hashtags) ? response.hashtags : [],
    slides,
    variations,
    seo: response.seo,
    sources: response.sources || []
  };
}

/**
 * Formats content specifically for clipboard copying.
 * Guarantees no HTML tags unless requested.
 */
export function formatForClipboard(viewModel: PreparedContentViewModel, mode: 'full' | 'caption' | 'slides' = 'full'): string {
  switch (mode) {
    case 'caption':
      return `${viewModel.plainTextCaption}\n\n${viewModel.hashtags.join(' ')}`;
    
    case 'slides':
      return viewModel.slides.map((s, i) => `Slide ${i + 1}: ${s.title}\n${s.plainText}`).join('\n\n');
    
    case 'full':
    default:
      let out = "";
      if (viewModel.title) out += `${viewModel.title.toUpperCase()}\n\n`;
      if (viewModel.plainTextContent) out += `${viewModel.plainTextContent}\n\n`;
      if (viewModel.plainTextCaption) out += `${viewModel.plainTextCaption}\n\n`;
      if (viewModel.hashtags.length > 0) out += `${viewModel.hashtags.join(' ')}\n\n`;
      return out.trim();
  }
}

/**
 * Prepares the data structure for saving to Firestore.
 * Ensures we save the original response PLUS the prepared views for speed.
 */
export function prepareForSave(viewModel: PreparedContentViewModel, originalResponse: AIContentResponse) {
  return {
    ...viewModel,
    originalResponse,
    savedAt: new Date().toISOString(),
  };
}
