import { AIContentResponse } from "../types";

/**
 * AI Validation Error Codes
 */
export type AIValidationErrorCode =
  | "EMPTY_RESPONSE"
  | "INVALID_JSON"
  | "INVALID_TOP_LEVEL_TYPE"
  | "MISSING_REQUIRED_FIELD"
  | "INVALID_FIELD_TYPE"
  | "INVALID_ARRAY_ITEM"
  | "UNUSABLE_RESPONSE";

/**
 * Custom Error Class for AI Response Validation
 */
export class AIResponseValidationError extends Error {
  code: AIValidationErrorCode;
  details?: Record<string, unknown>;

  constructor(code: AIValidationErrorCode, message: string, details?: Record<string, unknown>) {
    super(message);
    this.name = "AIResponseValidationError";
    this.code = code;
    this.details = details;
  }
}

/**
 * Strict JSON schema instructions for AI prompts.
 */
export const JSON_SCHEMA_INSTRUCTIONS = `
You MUST return a valid JSON object that strictly follows this schema:
{
  "title": "string",
  "content": "string (long form content or main body)",
  "caption": "string (shorter social media caption)",
  "hashtags": ["string"],
  "slides": [{"title": "string", "text": "string", "image": "string (optional prompt)"}],
  "variations": [{"title": "string", "content": "string", "caption": "string"}],
  "seo": {
    "metaTitle": "string",
    "metaDescription": "string",
    "keywords": ["string"]
  },
  "sources": ["string"]
}

Do NOT include any markdown formatting (like \`\`\`json) or explanations outside the JSON object. Just return the raw JSON.
`;

/**
 * Validates and parses the AI response string into a structured AIContentResponse object.
 * Enforces JSON structure and applies sensible defaults for missing fields.
 */
export function validateAndParseAIResponse(rawResponse: string): AIContentResponse {
  if (!rawResponse || rawResponse.trim().length === 0) {
    throw new AIResponseValidationError("EMPTY_RESPONSE", "Empty AI response received.");
  }

  let parsed: any;
  try {
    // Attempt to clean the response if it's wrapped in markdown code blocks
    let cleanResponse = rawResponse.trim();
    if (cleanResponse.startsWith("```json")) {
      cleanResponse = cleanResponse.split("```json")[1].split("```")[0].trim();
    } else if (cleanResponse.startsWith("```")) {
      cleanResponse = cleanResponse.split("```")[1].split("```")[0].trim();
    }

    // Last ditch: Find the first { and last } to handle "chatter" around JSON
    if (typeof cleanResponse === 'string') {
      const firstBrace = cleanResponse.indexOf("{");
      const lastBrace = cleanResponse.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace !== -1) {
        cleanResponse = cleanResponse.substring(firstBrace, lastBrace + 1);
      }
    }

    parsed = JSON.parse(cleanResponse);
  } catch (error) {
    throw new AIResponseValidationError(
      "INVALID_JSON", 
      `Invalid AI response format: ${error instanceof Error ? error.message : "JSON parse error"}`,
      { rawResponse }
    );
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new AIResponseValidationError("INVALID_TOP_LEVEL_TYPE", "AI response must be a JSON object.");
  }

  // Validate required fields
  const requiredFields: (keyof AIContentResponse)[] = ["title", "content", "caption", "hashtags"];
  for (const field of requiredFields) {
    if (parsed[field] === undefined || parsed[field] === null) {
      // We'll allow empty strings if the field exists but is empty, 
      // but if it's completely missing we might want to flag it for repair.
      // For production-readiness, we'll apply defaults but log a warning if crucial fields are missing.
    }
  }

  // Robust validation and mapping
  const validated: AIContentResponse = {
    title: String(parsed.title || ""),
    content: String(parsed.content || ""),
    caption: String(parsed.caption || ""),
    hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags.map(String) : [],
    slides: Array.isArray(parsed.slides) 
      ? parsed.slides.map((s: any, idx: number) => ({
          id: String(idx + 1),
          text: String(s.text || s.content || ""),
          title: String(s.title || ""),
          image: s.image && typeof s.image === 'string' && s.image.startsWith("http") ? s.image : undefined,
          imagePrompt: s.image && typeof s.image === 'string' && !s.image.startsWith("http") ? s.image : (s.title || s.text || "")
        }))
      : undefined,
    variations: Array.isArray(parsed.variations)
      ? parsed.variations.map((v: any) => ({
          title: String(v.title || ""),
          content: String(v.content || ""),
          caption: String(v.caption || "")
        }))
      : undefined,
    seo: parsed.seo && typeof parsed.seo === 'object' ? {
      metaTitle: String(parsed.seo.metaTitle || ""),
      metaDescription: String(parsed.seo.metaDescription || ""),
      keywords: Array.isArray(parsed.seo.keywords) ? parsed.seo.keywords.map(String) : []
    } : undefined,
    sources: Array.isArray(parsed.sources) ? parsed.sources.map(String) : undefined
  };

  // Critical content check
  if (!validated.content && (!validated.slides || validated.slides.length === 0) && (!validated.variations || validated.variations.length === 0)) {
    throw new AIResponseValidationError("UNUSABLE_RESPONSE", "Response contains no substantive content fields (content, slides, or variations).");
  }

  return validated;
}

/**
 * Mode detection for retry logic.
 */
export function detectRetryMode(rawResponse: string, error: any): "repair" | "regenerate" {
  if (!rawResponse || rawResponse.trim().length < 20) return "regenerate";
  
  // If it looks like it has some JSON structure but failed to parse
  const hasBraces = rawResponse.includes("{") && rawResponse.includes("}");
  const isHtml = rawResponse.toLowerCase().includes("<!doctype html>") || rawResponse.toLowerCase().includes("<html>");
  
  if (isHtml) return "regenerate";
  if (hasBraces) return "repair";
  
  return "regenerate";
}

/**
 * Prompt builders for retry system.
 */
export function buildRepairPrompt(rawOutput: string): string {
  return `
Your previous output was malformed and could not be parsed as valid JSON. 
Please FIX the structure of the following content and return ONLY the valid JSON object according to the schema.
DO NOT change the content language, tone, or information – ONLY fix the JSON formatting and field names.

MALFORMED CONTENT:
${rawOutput}

${JSON_SCHEMA_INSTRUCTIONS}
`;
}

export function buildRegeneratePrompt(originalTask: string): string {
  return `
The previous attempt to generate content failed because the output was not in the correct JSON format.
Please RE-GENERATE the content for the following task, ensuring strictly valid JSON output.

ORIGINAL TASK:
${originalTask}

${JSON_SCHEMA_INSTRUCTIONS}
`;
}

/**
 * Retry utility parameters.
 */
export interface GenerateWithRetryParams<T> {
  idToken: string;
  generate: (prompt: string) => Promise<string>;
  repair: (malformed: string, schema: string) => Promise<string>;
  originalPrompt: string;
  validator: (raw: string) => T;
  maxAttempts?: number;
  logger?: (event: Record<string, any>) => void;
}

/**
 * Main retry wrapper for AI generation.
 */
export async function generateWithValidationRetry<T>(
  params: GenerateWithRetryParams<T>
): Promise<T> {
  const { 
    generate, 
    repair, 
    originalPrompt, 
    validator, 
    maxAttempts = 3, 
    logger = (ev) => console.log("[AI Retry]", ev) 
  } = params;
  
  let currentPrompt = originalPrompt;
  let lastRawResponse = "";
  let lastError: any = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      logger({ event: "attempt_start", attempt });
      
      const rawResponse = await generate(currentPrompt);
      lastRawResponse = rawResponse;
      
      try {
        const validated = validator(rawResponse);
        logger({ event: "success", attempt });
        return validated;
      } catch (valError) {
        lastError = valError;
        
        if (attempt === maxAttempts) break;
        
        const mode = detectRetryMode(rawResponse, valError);
        logger({ event: "validation_failed", attempt, mode, error: valError instanceof Error ? valError.message : "Validation error" });

        if (mode === "repair") {
          // Attempt a repair call
          try {
            logger({ event: "repair_start", attempt });
            const repairedRaw = await repair(rawResponse, JSON_SCHEMA_INSTRUCTIONS);
            const validated = validator(repairedRaw);
            logger({ event: "repair_success", attempt });
            return validated;
          } catch (repairError) {
            logger({ event: "repair_failed", attempt, error: repairError instanceof Error ? repairError.message : "Repair error" });
            // If repair fails, next attempt will be a full regenerate with stricter prompt
            currentPrompt = buildRegeneratePrompt(originalPrompt);
          }
        } else {
          // Full regenerate
          currentPrompt = buildRegeneratePrompt(originalPrompt);
        }
      }
    } catch (genError) {
      lastError = genError;
      logger({ event: "generation_failed", attempt, error: genError instanceof Error ? genError.message : "Generation error" });
      if (attempt === maxAttempts) break;
      currentPrompt = buildRegeneratePrompt(originalPrompt);
    }
  }

  logger({ event: "final_failure", lastError: lastError?.message });
  throw new AIResponseValidationError(
    "UNUSABLE_RESPONSE", 
    `A generált tartalom ellenőrzése sikertelen volt több próbálkozás után is. Részletek: ${lastError?.message || 'Ismeretlen hiba'}`,
    { details: lastError?.message, code: lastError?.code }
  );
}

/**
 * Backward compatibility helper for simple fetch-based calls.
 * This can be phased out once Dashboard and CampaignMode are fully migrated to GenerateWithRetryParams.
 */
export async function generateWithValidationRetryLegacy<T>(
  apiCall: () => Promise<Response>,
  validator: (raw: string) => T,
  idToken: string,
  maxAttempts: number = 3
): Promise<T> {
  const params: GenerateWithRetryParams<T> = {
    idToken,
    generate: async () => {
      const resp = await apiCall();
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      return typeof data.content === 'string' ? data.content : JSON.stringify(data.content);
    },
    repair: async (malformed, schema) => {
      const resp = await fetch("/api/repair", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ malformedContent: malformed, schemaInstructions: schema })
      });
      if (!resp.ok) throw new Error(`Repair HTTP ${resp.status}`);
      const data = await resp.json();
      return data.content;
    },
    originalPrompt: "Original prompt not preserved in legacy mode",
    validator,
    maxAttempts
  };
  return generateWithValidationRetry(params);
}

/**
 * Validates and parses the AI campaign plan response.
 */
export function validateAndParseCampaignResponse(rawResponse: string): any {
  if (!rawResponse || rawResponse.trim().length === 0) {
    throw new AIResponseValidationError("EMPTY_RESPONSE", "Empty AI campaign response received.");
  }

  let parsed: any;
  try {
    let cleanResponse = rawResponse.trim();
    if (cleanResponse.startsWith("```json")) {
      cleanResponse = cleanResponse.split("```json")[1].split("```")[0].trim();
    } else if (cleanResponse.startsWith("```")) {
      cleanResponse = cleanResponse.split("```")[1].split("```")[0].trim();
    }
    
    if (typeof cleanResponse === 'string') {
      const firstBrace = cleanResponse.indexOf("{");
      const lastBrace = cleanResponse.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace !== -1) {
        cleanResponse = cleanResponse.substring(firstBrace, lastBrace + 1);
      }
    }

    parsed = JSON.parse(cleanResponse);
  } catch (error) {
    throw new AIResponseValidationError("INVALID_JSON", "Invalid Campaign AI response.", { rawResponse });
  }

  return {
    title: String(parsed.title || "Új Kampány"),
    summary: String(parsed.summary || ""),
    posts: Array.isArray(parsed.posts)
      ? parsed.posts.map((post: any) => ({
          platform: String(post.platform || "facebook"),
          type: String(post.type || ""),
          date: String(post.date || ""),
          topic: String(post.topic || ""),
          content: String(post.content || ""),
          caption: String(post.caption || ""),
          imagePrompt: String(post.imagePrompt || ""),
          slides: Array.isArray(post.slides)
            ? post.slides.map((s: any) => ({
                title: String(s.title || ""),
                text: String(s.text || ""),
                image: String(s.image || s.imagePrompt || "")
              }))
            : undefined
        }))
      : []
  };
}
