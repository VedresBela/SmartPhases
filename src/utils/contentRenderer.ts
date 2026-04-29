import { marked } from "marked";
import DOMPurify from "dompurify";
import { ContentPackage } from "../types";

/**
 * Transforms raw markdown from AI or editor into a ContentPackage object.
 * This is the central pipeline for all content rendering.
 */
export function createContentPackage(rawMarkdown: string): ContentPackage {
  // 0. Clean AI Artifacts
  const markdown = (rawMarkdown || "")
    .replace(/Variáció \d+:?/gi, '')
    .replace(/Megközelítés:.*?\n/gi, '')
    .replace(/^(Targeting|Approaching|Tone|Variáció):.*?\n/gim, '')
    .trim();
  
  // 1. Generate Sanitized HTML
  let html = "";
  try {
    // Basic marked parsing
    const rawHtml = marked.parse(markdown) as string;
    html = DOMPurify.sanitize(rawHtml);
  } catch (error) {
    console.error("Markdown parsing failed:", error);
    // Simple fallback to newline preservation if marked fails
    html = markdown.replace(/\n/g, "<br/>");
  }

  // 2. Derive Plain Text for Clipboard
  // We want a clean text representation without markdown symbols.
  let plain = markdown
    // Remove headers
    .replace(/^#+\s+/gm, "")
    // Remove bold/italic
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    // Remove links [text](url) -> text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, "")
    .replace(/`([^`]+)`/g, "$1")
    // Remove blockquotes
    .replace(/^\s*>\s+/gm, "")
    // Preserve list bullets but make them simple
    .replace(/^\s*[-*+]\s+/gm, "• ")
    .replace(/^\s*\d+\.\s+/gm, (match) => match.trim() + " ")
    .trim();

  return {
    markdown,
    html,
    plain
  };
}

/**
 * Ensures we have a ContentPackage even from old legacy strings.
 */
export function ensureContentPackage(content: string | ContentPackage | any): ContentPackage {
  if (!content) return createContentPackage("");
  
  // If it's already a package
  if (typeof content === "object" && content.markdown !== undefined) {
    return content as ContentPackage;
  }

  // If it's a string, we assume it might be markdown or html.
  // Given the current state of the app, generated content is HTML, 
  // but AI response is Markdown. 
  // If it contains tags, it's probably HTML.
  if (typeof content === "string" && /<[a-z][\s\S]*>/i.test(content)) {
    // It's HTML. We should ideally reverse it, but for now we'll just treat it as HTML
    // and try to get plain text from it.
    return {
      markdown: content, // We don't have the original markdown
      html: content,
      plain: stripHtml(content)
    };
  }

  // Otherwise assume it's markdown
  return createContentPackage(String(content));
}

/**
 * Utility to strip HTML tags.
 */
export function stripHtml(html: string): string {
  if (typeof document === "undefined") return html.replace(/<[^>]*>/g, "");
  const tmp = document.createElement("DIV");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
}
