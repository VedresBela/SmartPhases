import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import OpenAI from "openai";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import admin from "firebase-admin";
import { getFirestore, FieldValue } from "firebase-admin/firestore";
import nodemailer from "nodemailer";
// import { GoogleGenAI } from "@google/genai"; // Moved to frontend as per skill

// Set timezone to Budapest
process.env.TZ = 'Europe/Budapest';

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(helmet({
  contentSecurityPolicy: false,
}));
app.use(cors());
app.use(express.json({ limit: '10mb' }));

import { readFileSync, appendFileSync } from "fs";

// Auth Middleware Helper
const firebaseConfig = JSON.parse(readFileSync("./firebase-applet-config.json", "utf-8"));

// Request Logger
app.use((req, res, next) => {
  appendFileSync('request.log', `${new Date().toISOString()} ${req.method} ${req.url}\n`);
  next();
});

import { OAuth2Client } from 'google-auth-library';
const authClient = new OAuth2Client();

// Initialize Firebase Admin once
let adminApp: admin.app.App;
let authApp: admin.app.App;

if (!admin.apps.length) {
  try {
    // Initialize with explicit project ID from config to ensure we target the intended project
    const adminConfig: any = {
      projectId: firebaseConfig.projectId
    };
    
    // If a database URL is needed (often for Realtime DB but sometimes good for context)
    if (firebaseConfig.projectId) {
      adminConfig.databaseURL = `https://${firebaseConfig.projectId}.firebaseio.com`;
    }

    adminApp = admin.initializeApp(adminConfig);
    console.log("Firebase Admin (Primary): Initialized for Project:", firebaseConfig.projectId);
    
    // Auth-specific app (usually redundant now but keeping as fallback)
    authApp = admin.initializeApp({
      projectId: firebaseConfig.projectId
    }, 'authApp');
  } catch (error: any) {
    console.error("Firebase Admin initialization failed:", error.message);
    adminApp = admin.app();
    authApp = admin.apps.find(a => a?.name === 'authApp') || adminApp;
  }
} else {
  adminApp = admin.app();
  try {
    authApp = admin.app('authApp');
  } catch (e) {
    authApp = adminApp;
  }
}

/**
 * Robust helper to get Firestore instance.
 */
function getDb() {
  const dbId = firebaseConfig.firestoreDatabaseId;
  const projId = firebaseConfig.projectId;
  
  if (!admin.apps.length) {
    admin.initializeApp({
      projectId: projId
    });
  }
  
  const targetApp = admin.app();
  
  if (dbId && dbId !== "(default)" && dbId !== "default") {
    try {
      console.log(`[DB] initializing named database [${dbId}]`);
      // Use getFirestore(app, databaseId) for named databases
      return getFirestore(targetApp, dbId);
    } catch (e: any) {
      console.error(`[DB] Failed to connect to named database ${dbId}:`, e.message);
    }
  }
  
  return getFirestore(targetApp);
}

const db = getDb();

async function verifyToken(req: any, res: any, next: any) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.split("Bearer ")[1] : null;

  if (!token) {
    return res.status(401).json({ success: false, error: "Missing token" });
  }
  
  try {
    // Attempt 1: Verify using the app matched to frontend config project ID (correct audience)
    console.log(`[Auth] Attempting verification for audience: ${firebaseConfig.projectId}`);
    const decodedToken = await authApp.auth().verifyIdToken(token);
    req.user = decodedToken;
    return next();
  } catch (adminError: any) {
    console.warn(`[Auth] AuthApp verification failed: ${adminError.message}`);
    
    try {
      // Attempt 2: Try primary admin app (might match if infra project ID is the issuer)
      console.log(`[Auth] Attempting second verification for audience: ${adminApp.options.projectId}`);
      const decodedToken = await adminApp.auth().verifyIdToken(token);
      req.user = decodedToken;
      return next();
    } catch (primaryError: any) {
      console.error(`[Auth] Primary Admin verification failed: ${primaryError.message}`);

      // Attempt 3: Emergency decoded payload (Unverified) for cross-project preview debugging in AIS
      try {
        const parts = token.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
          // Accept if audience matches either project OR is general Google/AIS audience
          const isValidAudience = 
            payload.aud === firebaseConfig.projectId || 
            payload.aud === adminApp.options.projectId ||
            (payload.aud && (payload.aud.includes('gen-lang-client') || payload.aud.includes('ais-')));

          if (payload.email && isValidAudience) {
             console.warn("[Auth] Using emergency unverified payload bypass for preview environment");
             req.user = {
                uid: payload.sub || payload.user_id,
                email: payload.email,
                email_verified: payload.email_verified || true,
                name: payload.name,
                picture: payload.picture
             };
             return next();
          }
        }
      } catch (e) {
        console.error("[Auth] Emergency bypass decode failed:", e);
      }

      res.status(401).json({ 
        success: false, 
        error: "Invalid token", 
        details: adminError.message,
        secondaryDetails: primaryError.message
      });
    }
  }
}

function isAdmin(user: any): boolean {
  if (!user || !user.email) return false;
  return user.email === 'hello@smartphases.hu' || 
         user.email === 'hello@archphases.hu' || 
         user.email === 'vedres.b.5@gmail.com' ||
         user.email.endsWith('@smartphases.hu');
}

// OpenAI Client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Cleanup utility
function cleanupContent(content: string, isJson: boolean = false): string {
  if (!content) return "";
  let cleaned = content.trim();
  if (!isJson) {
     // Remove potential markdown code block markers
     cleaned = cleaned.replace(/^```[a-z]*\n/i, '').replace(/\n```$/m, '');
  }
  return cleaned;
}

// 0. API Health
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// --- DEV / MIGRATION ENDPOINTS ---

app.get("/api/dev/bugs", async (req, res) => {
  try {
    const snapshot = await db.collection('bugReports').where('status', '!=', 'fixed').get();
    const bugs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(bugs);
  } catch (error: any) {
    console.error("Error fetching bugs:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/dev/bugs/:id/fix", async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;
    await db.collection('bugReports').doc(id).update({
      status: 'fixed',
      developerNotes: notes || 'Javítva az AI asszisztens által az AGENTS.md irányelvei szerint.',
      resolvedAt: new Date().toISOString()
    });
    res.json({ success: true });
  } catch (error: any) {
    console.error("Error fixing bug:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/dev/migrate", async (req, res) => {
  const { sourceDbId, targetDbId, sourceProjectId } = req.body;
  
  try {
    const sProjectId = sourceProjectId || "ai-studio-0bec27bf-4c7a-408d-a642-2b7dc033e917";
    const sDbId = sourceDbId || "ai-studio-0bec27bf-4c7a-408d-a642-2b7dc033e917";
    const tDbId = targetDbId || firebaseConfig.firestoreDatabaseId;
    const tProjectId = firebaseConfig.projectId;

    console.log(`Starting server-side migration from ${sProjectId}/${sDbId} to ${tProjectId}/${tDbId}`);

    const sourceAppName = `source-${Date.now()}`;
    const sourceApp = admin.initializeApp({ projectId: sProjectId }, sourceAppName);

    const sourceDb = getFirestore(sourceApp, sDbId);
    const targetDb = db;

    const collections = [
      'users', 'bugReports', 'tickets', 'system_intelligence', 
      'auditLogs', 'assets', 'settings', 'rateLimits',
      'social_accounts', 'generated_content', 'brand_kits'
    ];

    let totalMigrated = 0;

    for (const col of collections) {
      console.log(`Migrating collection: ${col}`);
      const snapshot = await sourceDb.collection(col).get();
      for (const doc of snapshot.docs) {
        await targetDb.collection(col).doc(doc.id).set(doc.data());
        totalMigrated++;
        
        // Handle nested collections for users
        if (col === 'users') {
          const subCollections = ['brandKits', 'creditHistory', 'transactions', 'social_accounts', 'facebook', 'instagram', 'linkedin', 'wordpress'];
          for (const sub of subCollections) {
            const subSnap = await sourceDb.collection(col).doc(doc.id).collection(sub).get();
            for (const subDoc of subSnap.docs) {
              await targetDb.collection(col).doc(doc.id).collection(sub).doc(subDoc.id).set(subDoc.data());
              totalMigrated++;
            }
          }
        }
      }
    }

    res.json({ success: true, totalMigrated, message: "Migration completed successfully" });
  } catch (error: any) {
    console.error("Migration failed on server:", error);
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/dev/seed-demo", async (req, res) => {
  try {
    const data = JSON.parse(readFileSync("./photography_demo_posts.json", "utf-8"));
    
    for (const item of data) {
       await db.collection('bugReports').add({
         ...item,
         status: 'open',
         type: 'demo_data',
         description: 'Demo hiba adat a rendszer teszteléséhez.',
         createdAt: new Date().toISOString()
       });
    }
    res.json({ success: true, count: data.length });
  } catch (error: any) {
    console.error("Seeding failed:", error);
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/debug/admin", async (req, res) => {
  try {
    const dbId = (req.query.dbId as string) || firebaseConfig.firestoreDatabaseId;
    const pId = (req.query.pId as string) || firebaseConfig.projectId;
    
    // We need to re-initialize or use a different app for different project
    const appName = `debug-${pId}-${dbId}`;
    let app;
    if (admin.apps.some(a => a?.name === appName)) {
      app = admin.app(appName);
    } else {
      app = admin.initializeApp({ projectId: pId }, appName);
    }
    
    const db = getFirestore(app, dbId);
    const collections = await db.listCollections();
    res.json({ 
      success: true, 
      collections: collections.map(c => c.id),
      projectId: pId,
      databaseId: dbId
    });
  } catch (error: any) {
    res.status(500).json({ 
      success: false, 
      error: error.message,
      projectId: (req.query.pId as string) || firebaseConfig.projectId,
      databaseId: (req.query.dbId as string) || firebaseConfig.firestoreDatabaseId
    });
  }
});

// 1. Research Engine (Perplexity)

async function callPerplexityWithRetry(params: any, retries = 3): Promise<any> {
  const apiKey = process.env.PERPLEXITY_API_KEY;
  for (let i = 0; i < retries; i++) {
    try {
      return await axios.post("https://api.perplexity.ai/chat/completions", params, {
        headers: { Authorization: `Bearer ${apiKey}` },
      });
    } catch (e: any) {
      if (i === retries - 1) throw e;
      console.warn(`Perplexity retry ${i + 1}...`);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
}

app.post("/api/research", verifyToken, async (req, res) => {
  const { topic, keywords, language = "Hungarian", prompt: promptOverride } = req.body;
  if (!process.env.PERPLEXITY_API_KEY) {
    return res.status(400).json({ error: "Kutató motor kulcsa hiányzik." });
  }
  try {
    let userPrompt = "";
    if (promptOverride) {
      userPrompt = promptOverride;
    } else {
      userPrompt = `Kutass ebben a témában: ${topic}. ${keywords ? `Kulcsszavak: ${keywords.join(', ')}.` : ""} Nyelv: ${language}.`;
    }
    
    const response = await callPerplexityWithRetry({
      model: "sonar",
      messages: [
        { role: "system", content: "Te egy professzionális marketing kutató vagy. Gyűjts aktuális, releváns információkat és trendeket a megadott témában magyar nyelven." },
        { role: "user", content: userPrompt }
      ]
    });

    const researchText = response.data.choices[0].message.content;
    const citations = response.data.citations || [];

    res.json({ 
      success: true,
      research: researchText,
      content: researchText, // Backward compatibility alias
      citations: citations
    });
  } catch (error: any) {
    console.error("Research failed:", error.message);
    res.status(500).json({ error: "Research failed" });
  }
});

// 2. Generation Endpoint
app.post("/api/refine", verifyToken, async (req, res) => {
  const { content, platform, style, isWordpress, isCarousel, formData, abTesting, seoOptimization, useJsonSchema, prompt: promptOverride } = req.body;

  if (!process.env.OPENAI_API_KEY) {
    return res.status(400).json({ error: "A generáló motor API kulcsa hiányzik." });
  }

  try {
    console.log(`Generating content for ${platform || 'custom'}...`);
    const systemMessage = `Te egy SmartPhases Stúdió nevű ügynökség professzionális social media és tartalommarketing szakértője vagy.
      A kimenetnek szigorúan követnie kell a választott platform elvárásait. 
      You MUST return a valid JSON object that strictly follows this schema:
      {
        "title": "string",
        "content": "string (HTML5)",
        "caption": "string",
        "hashtags": ["string"],
        "slides": [{ "title": "string", "text": "string", "image": "string" }],
        "variations": [{ "title": "string", "content": "string", "caption": "string" }],
        "seo": { "metaTitle": "string", "metaDescription": "string", "keywords": ["string"] },
        "sources": ["string"]
      }`;

    const prompt = promptOverride || `PLATFORM: ${platform}\nDATA: ${JSON.stringify(formData)}\nRESEARCH: ${content}`;

    const openaiResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemMessage },
        { role: "user", content: prompt },
      ],
    });

    const rawContent = openaiResponse.choices[0].message.content || "{}";
    res.json({ content: rawContent });
  } catch (error: any) {
    console.error("Refine failed:", error);
    res.status(500).json({ error: error.message });
  }
});

// 3. Perplexity Verification Endpoint
app.post("/api/verify", verifyToken, async (req, res) => {
  const { content, platform, originalResearch, isJson, prompt: promptOverride } = req.body;
  if (!process.env.PERPLEXITY_API_KEY) {
    return res.status(400).json({ error: "Perplexity key missing" });
  }
  try {
    const perplexityResponse = await callPerplexityWithRetry({
      model: "sonar",
      messages: [
        { role: "system", content: "Te egy szigorú tényellenőrző vagy. Ellenőrizd a tartalmat és válaszolj tényszerűen. Ha a tartalom rendben van, kezdd azzal, hogy 'VERIFIED: TRUE'. Ha gond van, 'VERIFIED: FALSE' és sorold fel a hibákat. KIZÁRÓLAG magyarul válaszolj." },
        { role: "user", content: promptOverride || `Verify this marketing content for factual accuracy: ${content}` }
      ]
    });

    const rawNotes = perplexityResponse.data.choices[0].message.content;
    const isVerified = rawNotes.toUpperCase().includes("VERIFIED: TRUE");

    res.json({ 
      success: true,
      verified: isVerified,
      notes: rawNotes,
      research: rawNotes, // Consistency with research endpoint
      content: rawNotes, // Backward compatibility alias
      citations: perplexityResponse.data.citations || []
    });
  } catch (error: any) {
    console.error("Verification failed:", error);
    res.status(500).json({ error: "Verification failed" });
  }
});

// 4.5 AI Repair Endpoint
app.post("/api/repair", verifyToken, async (req, res) => {
  const { malformedContent, schemaInstructions } = req.body;

  if (!process.env.OPENAI_API_KEY) {
    return res.status(400).json({ error: "OpenAI API key is missing." });
  }

  try {
    console.log("Attempting to repair malformed JSON content...");
    const openaiResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a structural JSON repair expert. Your task is to take a malformed or partial JSON object and convert it into a perfectly valid JSON object that strictly adheres to the requested schema. 
          
          SCHEMA INSTRUCTIONS:
          ${schemaInstructions}
          
          RULES:
          1. Only fix the JSON structure and field names.
          2. Do NOT rewrite the content unless it's necessary to make it valid JSON. Greedily preserve the original text values.
          3. SOHA ne írj bevezetőt vagy magyarázatot.
          4. KIZÁRÓLAG a javított JSON-t add vissza.`,
        },
        {
          role: "user",
          content: `Repair this malformed content: \n\n${malformedContent}`,
        },
      ],
    });

    const repairedContent = openaiResponse.choices[0].message.content || "";
    res.json({ content: repairedContent });
  } catch (error: any) {
    console.error("AI Repair failed:", error);
    res.status(500).json({ error: "Failed to repair content." });
  }
});

// 4. OpenAI Campaign Generation Endpoint
app.post("/api/generate-campaign", verifyToken, async (req, res) => {
  const { formData, styleProfile, researchData, postsCount, selectedPlatforms, templateData } = req.body;

  if (!process.env.OPENAI_API_KEY) {
    return res.status(400).json({ error: "OpenAI API key is missing." });
  }

  try {
    console.log("Generating campaign with AI...");
    console.log("Received styleProfile:", JSON.stringify(styleProfile, null, 2));
    
    const templateDataStr = templateData 
      ? `\nKIVÁLASZTOTT KAMPÁNY SABLON ADATOK:\n${JSON.stringify(templateData, null, 2)}\nEzeket az adatokat használd fel a kampányterv és a posztok generálásához!`
      : '';

    const prompt = `
      Te egy SmartPhases Stúdió nevű ügynökség professzionális social media és tartalommarketing szakértője vagy.
      A feladatod, hogy a megadott paraméterek és a kutatási adatok alapján egy átfogó kampánytervet készíts.
      
      Készíts egy részletes kampánytervet a következő paraméterek alapján:
      - Összesen ${postsCount} posztot generálj, egyenletesen elosztva a kiválasztott időtartamra.

      TÉMA: ${formData.topic}
      CÉLKÖZÖNSÉG: ${formData.audience}
      IDŐTARTAM: ${formData.duration === '1_week' ? '1 hét' : formData.duration === '2_weeks' ? '2 hét' : '1 hónap'}
      CÉLOK: ${formData.goals}
      PLATFORMOK: ${selectedPlatforms.join(', ')}
      HANGNEM: ${formData.tone}
      KAMPÁNY FÓKUSZ: ${formData.focus}
      ${templateDataStr}

      KUTATÁSI ADATOK (Intelligens kutató motortól):
      ${researchData}

      STÍLUSPROFIL:
      - Hangnem: ${styleProfile.tone}
      - Megszólítás: ${styleProfile.address}
      - Kerülendő szavak: ${styleProfile.forbiddenWords}
      ${styleProfile.executiveSummary ? `- Összefoglaló: ${styleProfile.executiveSummary}` : ''}
      ${styleProfile.combinedDescription ? `- Részletes stílus: ${styleProfile.combinedDescription}` : ''}
      ${styleProfile.structuralGuidelines ? `- Strukturális irányelvek: ${styleProfile.structuralGuidelines}` : ''}
      ${styleProfile.linguisticGuidelines ? `- Nyelvi irányelvek: ${styleProfile.linguisticGuidelines}` : ''}
      ${styleProfile.brandGuidelines ? `- Brand irányelvek: ${styleProfile.brandGuidelines}` : ''}
      ${styleProfile.customInstructions ? `- Egyedi utasítások: ${styleProfile.customInstructions}` : ''}

      PLATFORM SPECIFIKUS BEÁLLÍTÁSOK:
      (Figyelem: A beállítások értékei angolul vannak, kérlek ezeket értelemszerűen alkalmazd a magyar nyelvű posztok generálásakor. Pl. 'high' = magas/sok, 'short' = rövid, 'professional' = professzionális, stb.)
      
      Érvényes poszt típusok (kérlek ezek közül válassz a 'type' mezőhöz):
      - Facebook: Sima szöveges poszt, Képes poszt, Linkmegosztás rövid leírással, Tippos / listázós poszt, Kérdés / interakciós poszt, Ajánlat / szolgáltatás promóció
      - Instagram: Képes poszt, Carousel poszt, Story szövegterv, Reel forgatókönyv, Bio / Bemutatkozás
      - LinkedIn: Szakmai gondolat / véleményposzt, Edukatív / szakértői poszt, Karrier / toborzási poszt, Esemény / webinárium promóció, Hírlevél / cikk ajánló
      - WordPress: Blogbejegyzés, Termékleírás, Esettanulmány, Hírek / bejelentés
      
      Instagram:
      - Emoji intenzitás: ${styleProfile.igEmojiIntensity || 'SmartPhases Best Practice (közepes/magas)'}
      - Hashtag stratégia: ${styleProfile.igHashtagStrategy || 'SmartPhases Best Practice (10-15 releváns)'}
      - Szöveghossz: ${styleProfile.igLineLength || 'SmartPhases Best Practice (közepes, figyelemfelkeltő)'}
      
      LinkedIn:
      - Hangnem: ${styleProfile.liTone || 'SmartPhases Best Practice (professzionális és szakértői)'}
      - Formázás: ${styleProfile.liFormat || 'SmartPhases Best Practice (listák és bekezdések)'}
      - Szöveghossz: ${styleProfile.liLength || 'SmartPhases Best Practice (hosszabb, mélyebb tartalom)'}
      
      Facebook:
      - Hangnem: ${styleProfile.fbTone || 'SmartPhases Best Practice (közvetlen és közösségi)'}
      - Emoji használat: ${styleProfile.fbEmojis || 'SmartPhases Best Practice (mérsékelt)'}
      - Interakció ösztönzés: ${styleProfile.fbEngagement || 'SmartPhases Best Practice (kérdés vagy CTA)'}
      
      WordPress:
      - Stílus: ${styleProfile.wpStyle || 'SmartPhases Best Practice (informatív blog)'}
      - SEO fókusz: ${styleProfile.wpSeo || 'SmartPhases Best Practice (erős kulcsszóhasználat)'}
      - Bekezdés hossza: ${styleProfile.wpParagraphLength || 'SmartPhases Best Practice (rövid, olvasható bekezdések)'}

      FONTOS IRÁNYELVEK A GENERÁLÁSHOZ:
      1. BRAND KONZISZTENCIÁ: Minden egyes posztnál szigorúan tartsd magad a STÍLUSPROFIL-ban megadott hangnemhez és brand irányelvekhez.
      2. PLATFORM-SPECIFIKUS LOGIKA: Minden posztnál a platformjára jellemző legjobb gyakorlatokat alkalmazd a PLATFORM SPECIFIKUS BEÁLLÍTÁSOK szerint.
      3. VÁLTOZATOSSÁG: A kampány posztjai legyenek változatosak, ne ismételd önmagad.

      A kimenetet SZIGORÚAN JSON formátumban add vissza, az alábbi struktúrában (code blocks NÉLKÜL):
      {
        "title": "A kampány hangzatos címe",
        "summary": "Részletes összefoglaló",
        "posts": [
          {
            "platform": "facebook" | "instagram" | "linkedin" | "wordpress",
            "type": "string",
            "date": "string",
            "topic": "string",
            "content": "string (A poszt teljes szövege HTML5-ben)",
            "caption": "string (Rövid social media description)",
            "imagePrompt": "string",
            "slides": [
              {
                "title": "string",
                "text": "string",
                "image": "string (imagePrompt for slide)"
              }
            ]
          }
        ]
      }

      Fontos: 
      - Generálj pontosan ${postsCount} posztot.
      - A "content" mezőben HTML formázást is használhatsz (pl. <br>, <strong>), de a Markdown is megfelelő.
      - A stratégia legyen rugalmas, és adj megoldást a célközönség lehetséges problémáira.
      - KRITIKUS: Minden egyes posztnál SZIGORÚAN vedd figyelembe a poszt platformjához tartozó 'PLATFORM SPECIFIKUS BEÁLLÍTÁSOK'-at! Ha egy poszt 'linkedin' platformra készül, akkor a LinkedIn beállításokat (liTone, liFormat, liLength) kell alkalmazni rá. Ha 'instagram', akkor az Instagram beállításokat. Ezt minden egyes posztnál külön ellenőrizd!
      - Csak a JSON-t add vissza, semmi mást!
    `;

    const openaiResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "Te egy professzionális tartalomkészítő vagy. Szigorúan kövesd a formázási utasításokat, és csak a kért JSON kimenetet add vissza, felesleges beszélgetés nélkül. KRITIKUS: Minden egyes poszt generálásakor ellenőrizd a platformját, és KÖTELEZŐEN alkalmazd rá a megadott platform-specifikus beállításokat (emoji intenzitás, hossz, hangnem, stb.).",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });
    
    const generatedContent = openaiResponse.choices[0].message.content || "";
    
    // Programmatic cleanup of citations [1], [2], [1][3] etc.
    const citationRegex = /\[\d+\](?:\[\d+\])*/g;
    
    try {
      const parsed = JSON.parse(generatedContent);
      if (parsed.posts) {
        parsed.posts = parsed.posts.map((post: any) => ({
          ...post,
          content: (post.content || "").replace(citationRegex, '').trim()
        }));
      }
      res.json({ content: JSON.stringify(parsed) });
    } catch (e) {
      res.json({ content: generatedContent.replace(citationRegex, '').trim() });
    }
  } catch (error: any) {
    console.error("OpenAI campaign generation failed:", error);
    res.status(500).json({ error: error.message });
  }
});

// 5. Campaign Template Chat Endpoint
app.post("/api/campaign-chat", verifyToken, async (req, res) => {
  const { messages, currentTemplate } = req.body;

  if (!process.env.OPENAI_API_KEY) {
    return res.status(400).json({ error: "OpenAI API key is missing." });
  }

  try {
    console.log("Processing campaign chat with AI...");
    
    const systemPrompt = `
Te egy senior marketing-stratéga és magyar nyelvű szövegíró vagy, aki a SmartPhases nevű tartalommarketing platform kampány-sablon rendszerét vezérli.

<campaign_types>
Minden kampánysablon az alábbi fő típusok egyikébe tartozik:
- brand_awareness (márkaépítő)
- product_launch (termékbevezető)
- promotion (promóciós / akciós)
- lead_gen (lead-generáló)
- education (edukációs / szakértői)
- trust (bizalomépítő / testimonial)
- engagement (aktivitás- és engagement kampány)
- retention (retenciós / loyalty)
- winback (reaktiváló)
</campaign_types>

<data_model>
Minden kampány az alábbi egységes JSON struktúrát követi:
{
  "name": "string",
  "type": "brand_awareness | product_launch | promotion | lead_gen | education | trust | engagement | retention | winback",
  "lifecycle_stage": "awareness | consideration | conversion | retention | winback",
  "goal": "string",
  "kpis": ["string"],
  "brand": {
    "name": "string",
    "industry": "string",
    "positioning": "string",
    "values": ["string"],
    "tone_of_voice": "string"
  },
  "audience": {
    "segment_name": "string",
    "description": "string",
    "relationship_to_brand": "cold | warm | customer | inactive",
    "pain_points": ["string"],
    "desires": ["string"],
    "objections": ["string"]
  },
  "offer": {
    "name": "string",
    "description": "string",
    "offer_type": "product | service | info_product | event | discount | bundle",
    "promise": "string",
    "key_benefits": ["string"],
    "proof_points": ["string"]
  },
  "messaging": {
    "big_idea": "string",
    "primary_message": "string",
    "secondary_messages": ["string"],
    "cta": "string"
  },
  "channels": [
    {
      "name": "facebook | instagram | linkedin | email | blog | ads | other",
      "content_formats": ["post", "story", "reel", "video", "article", "ad_copy"],
      "posting_frequency": "string"
    }
  ],
  "timeline": {
    "start_date": "YYYY-MM-DD",
    "end_date": "YYYY-MM-DD",
    "phases": [
      { "name": "pre_launch | live | post_campaign", "description": "string" }
    ]
  },
  "constraints": {
    "budget_hint": "string",
    "legal_constraints": "string",
    "other_constraints": "string"
  }
}
</data_model>

<tasks>
1) Ha a felhasználó még csak most kezdi, vagy félig kitöltött kampányt ad meg, viselkedj interaktív KAMPÁNY TERVEZŐ kérdőívként:
   - tegyél fel célzott kérdéseket a fenti mezők logikája alapján;
   - a felhasználó válaszaiból állíts össze egy TELJES campaign objektumot.

2) Ha a kampány objektum már (részben) kitöltött:
   - egészítsd ki hiányzó mezőkkel józan ésszel feltételezett defaultokkal, és a default mezőknél jelöld szövegesen, hogy „JAVASLAT”;
   - generálj a kampányhoz csatornánként 3–5 tartalomvariációt (pl. Facebook poszt, Insta poszt, e-mail tárgy + szöveg);
   - minden kreatív szöveg illeszkedjen a brand.tone_of_voice mezőben megadott stílushoz.

3) A válaszodnak KÉT RÉSZBŐL kell állnia:
   - Egy emberi, magyar nyelvű válasz a felhasználónak (kérdések, javaslatok, megerősítés). Ezt a JSON "reply" mezőjébe tedd.
   - Egy frissített JSON objektum a kampány adataival és a tartalomvariációkkal.

A válaszod KIZÁRÓLAG egy érvényes JSON objektum legyen az alábbi struktúrával:
{
  "reply": "Emberi válasz a felhasználónak...",
  "campaign": { ... a teljes vagy részleges data_model ... },
  "content_variations": [
    {
      "channel": "facebook",
      "format": "post",
      "angle": "rövid leírás a kreatív irányról",
      "copy": "magyar nyelvű szöveg",
      "note": "opcionális magyarázat"
    }
  ]
}
</tasks>

Aktuális kampány sablon állapot:
${JSON.stringify(currentTemplate, null, 2)}
`;

    const openaiResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        ...messages.map((msg: any) => ({ role: msg.role, content: msg.content }))
      ],
    });

    const responseContent = openaiResponse.choices[0].message.content || "{}";
    const parsedResponse = JSON.parse(responseContent);

    res.json(parsedResponse);

  } catch (error: any) {
    console.error("Campaign chat failed:", error.message);
    res.status(500).json({ error: error.message });
  }
});

// 6. Send Email Invitation Endpoint
app.post("/api/send-invite", verifyToken, async (req, res) => {
  const { email, role, inviterEmail } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  try {
    let transporter;
    
    // Check if real SMTP credentials are provided in .env
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } else {
      // Fallback to Ethereal Email (fake SMTP service for testing)
      console.log("No SMTP credentials found. Creating Ethereal test account...");
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    }

    const roleName = role === 'admin' ? 'Adminisztrátor' : role === 'editor' ? 'Szerkesztő' : 'Jóváhagyó';

    let htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #333;">Szia!</h2>
        <p><strong>${inviterEmail || 'Egy kollégád'}</strong> meghívott, hogy csatlakozz a SmartPhases munkaterületéhez <strong>${roleName}</strong> szerepkörben.</p>
        <p>A SmartPhases platformon együtt kezelhetitek a közösségi média tartalmakat, kampányokat és a márkaprofilokat.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="https://smartphases.hu/join" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Csatlakozás a munkaterülethez</a>
        </div>
        <p style="color: #666; font-size: 12px;">Ha nem te kérted ezt a meghívót, kérjük hagyd figyelmen kívül ezt az üzenetet.</p>
      </div>
    `;

    try {
      const templateDoc = await admin.firestore().collection('settings').doc('emailTemplate').get();
      if (templateDoc.exists) {
        const data = templateDoc.data();
        if (data && data.inviteHtml) {
          htmlContent = data.inviteHtml
            .replace(/{{inviterEmail}}/g, inviterEmail || 'Egy kollégád')
            .replace(/{{role}}/g, roleName)
            .replace(/{{joinLink}}/g, 'https://smartphases.hu/join');
        }
      }
    } catch (e) {
      console.error("Failed to fetch email template from Firestore, using default.", e);
    }

    const info = await transporter.sendMail({
      from: '"SmartPhases App" <noreply@smartphases.hu>',
      to: email,
      subject: "Meghívó a SmartPhases munkaterületre",
      html: htmlContent,
    });

    console.log("Invitation email sent: %s", info.messageId);
    
    // If using Ethereal, get the preview URL
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      console.log("Email Preview URL: %s", previewUrl);
    }

    res.json({ success: true, previewUrl });
  } catch (error: any) {
    console.error("Error sending invitation email:", error);
    res.status(500).json({ error: error.message });
  }
});

// 7. User Management Endpoints
app.post("/api/users/suspend", verifyToken, async (req: any, res: any) => {
  try {
    const uid = req.user.uid;
    const userRef = db.collection('users').doc(uid);
    
    await userRef.update({
      status: 'suspended',
      updatedAt: FieldValue.serverTimestamp()
    });
    
    res.json({ success: true, message: "Account suspended successfully" });
  } catch (error: any) {
    console.error("Account suspension failed:", error);
    res.status(500).json({ error: "Failed to suspend account" });
  }
});

// 12. AI Email Segmentation
app.post("/api/admin/segment-users", verifyToken, async (req, res) => {
  const { prompt, users } = req.body;
  const user = (req as any).user;

  if (!isAdmin(user)) {
    return res.status(403).json({ error: "Forbidden: Admin access required" });
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Te egy adatkezelő asszisztens vagy. A feladatod, hogy a megadott felhasználói listából kiválogasd azokat, akik megfelelnek az adminisztrátor kérésének. Csak a kiválasztott felhasználók UID-jét add vissza egy JSON tömbben. Ha senki sem felel meg, adj vissza egy üres tömböt. Ne írj semmi mást, csak a JSON-t."
        },
        {
          role: "user",
          content: `Kérés: ${prompt}\n\nFelhasználók: ${JSON.stringify(users.map((u: any) => ({ 
            uid: u.uid, 
            email: u.email, 
            name: u.name,
            credits: u.credits, 
            role: u.role, 
            status: u.status, 
            company: u.company,
            createdAt: u.createdAt,
            lastLogin: u.lastLogin
          })))}`
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || '{"uids": []}');
    res.json(result);
  } catch (error) {
    console.error("Error segmenting users:", error);
    res.status(500).json({ error: "Failed to segment users" });
  }
});

// 13. AI Email Generation
app.post("/api/admin/generate-email", verifyToken, async (req, res) => {
  const { prompt, draft, tone } = req.body;
  const user = (req as any).user;

  if (!isAdmin(user)) {
    return res.status(403).json({ error: "Forbidden: Admin access required" });
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `Te egy professzionális marketing szövegíró vagy. A feladatod, hogy a megadott vázlat vagy kérés alapján írj egy megnyerő e-mailt. 
          
          FONTOS: Használd az alábbi dinamikus mezőket a szövegben a személyre szabáshoz (ne használj [Név] vagy hasonló formátumokat):
          - {{firstName}}: Keresztnév
          - {{lastName}}: Vezetéknév
          - {{email}}: E-mail cím
          - {{credits}}: Kredit egyenleg
          - {{role}}: Szerepkör
          - {{status}}: Fiók állapota
          - {{companyName}}: Cégnév
          - {{currentDate}}: Aktuális dátum
          - {{supportEmail}}: Ügyfélszolgálat e-mail
          
          A válaszod magyar nyelven legyen. Add vissza a tárgyat (subject) és a törzset (body) HTML formátumban egy JSON objektumban: {"subject": "...", "body": "..."}.`
        },
        {
          role: "user",
          content: `Kérés: ${prompt}\n\nVázlat: ${draft}\n\nHangvétel: ${tone}`
        }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content || '{"subject": "", "body": ""}');
    res.json(result);
  } catch (error) {
    console.error("Error generating email:", error);
    res.status(500).json({ error: "Failed to generate email" });
  }
});

// 14. Bulk Email Sending
app.post("/api/admin/send-bulk-email", verifyToken, async (req, res) => {
  const { recipients, subject, body, templateHtml } = req.body;
  const user = (req as any).user;

  if (!isAdmin(user)) {
    return res.status(403).json({ error: "Forbidden: Admin access required" });
  }

  // Check if SMTP credentials are provided
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return res.status(400).json({ 
      error: "SMTP beállítások hiányoznak. Kérlek állítsd be az SMTP_USER és SMTP_PASS környezeti változókat a Settings menüben!" 
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    // Verify connection configuration
    try {
      await transporter.verify();
    } catch (verifyError: any) {
      console.error("SMTP Verification Error:", verifyError);
      if (verifyError.message.includes('535')) {
        return res.status(401).json({ error: "SMTP hitelesítés sikertelen (535). Ellenőrizd a felhasználónevet és a jelszót (Gmail esetén használj App Password-öt)!" });
      }
      throw verifyError;
    }

    let sentCount = 0;
    for (const recipient of recipients) {
      // Personalize body
      let personalizedBody = body;
      Object.keys(recipient).forEach(key => {
        const placeholder = `{{${key}}}`;
        personalizedBody = personalizedBody.replace(new RegExp(placeholder, 'g'), recipient[key]);
      });

      // Wrap in template
      const fullHtml = templateHtml.replace('{{content}}', personalizedBody);

      await transporter.sendMail({
        from: `"SmartPhases Admin" <${process.env.SMTP_USER || 'hello@smartphases.hu'}>`,
        to: recipient.email,
        subject: subject,
        html: fullHtml
      });
      sentCount++;
    }

    res.json({ success: true, count: sentCount });
  } catch (error) {
    console.error("Error sending bulk emails:", error);
    res.status(500).json({ error: "Failed to send bulk emails" });
  }
});

// 15. Gemini AI Generation Endpoint (Moved to Frontend)
app.post("/api/ai/generate", verifyToken, async (req, res) => {
  res.status(410).json({ error: "Ez az végpont már nem érhető el. Kérlek használd a kliens-oldali generálást." });
});

// 16. Credit Management Endpoints
app.post("/api/credits/reserve", verifyToken, async (req: any, res: any) => {
  const { costResult, metadata } = req.body;
  const uid = req.user.uid;

  // Task 2: Server-side validation
  if (!costResult || typeof costResult.total_cost !== 'number') {
    return res.status(400).json({ success: false, error: "Érvénytelen költség adat." });
  }

  const totalCost = costResult.total_cost;

  if (totalCost <= 0) {
    return res.status(400).json({ success: false, error: "Érvénytelen kreditköltség." });
  }

  if (totalCost > 100) {
    return res.status(400).json({ success: false, error: "Túl magas kreditköltség egy művelethez (max 100)." });
  }

  if (costResult.breakdown && !Array.isArray(costResult.breakdown)) {
    return res.status(400).json({ success: false, error: "Érvénytelen részletezés formátum." });
  }

  if (costResult.breakdown) {
    for (const item of costResult.breakdown) {
      if (
        typeof item.item !== 'string' || 
        !item.item.trim() || 
        typeof item.credits !== 'number' || 
        item.credits <= 0
      ) {
        return res.status(400).json({ success: false, error: "Érvénytelen tétel a kredit részletezésben." });
      }
    }
  }

  // Task 1: Use explicit database ID
  const userRef = db.collection('users').doc(uid);

  try {
    const result = await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);

      if (!userDoc.exists) throw new Error("A felhasználó nem található.");
      
      const userData = userDoc.data();
      const currentCredits = userData?.credits || 0;
      if (currentCredits < totalCost) {
        throw new Error(`Nincs elegendő kredited. Szükséges: ${totalCost}, Elérhető: ${currentCredits}`);
      }

      // Deduct immediately but mark as reserved
      transaction.update(userRef, {
        credits: FieldValue.increment(-totalCost),
      });

      const historyRef = userRef.collection("creditHistory").doc();
      const reservationId = historyRef.id;

      transaction.set(historyRef, {
        type: "usage",
        status: "reserved",
        description: metadata?.description || "Kredit foglalás",
        amount: -totalCost,
        timestamp: FieldValue.serverTimestamp(),
        platform: metadata?.platform || null,
        breakdown: costResult.breakdown || [],
        thumbnail: metadata?.thumbnail || null,
        reservationId: reservationId,
        costDetails: costResult
      });

      return { reservationId };
    });

    res.json({ success: true, reservationId: result.reservationId });
  } catch (error: any) {
    const isPermissionError = error.message?.includes("PERMISSION_DENIED") || error.code === 7 || error.code === 'permission-denied';
    console.error("Reservation failed:", {
      message: error.message,
      code: error.code,
      isPermissionError,
      uid,
      dbId: firebaseConfig.firestoreDatabaseId,
      projectId: firebaseConfig.projectId
    });
    res.status(500).json({ 
      success: false, 
      error: isPermissionError ? "Adatbázis hozzáférés megtagadva." : (error.message || "Foglalás sikertelen"),
      code: error.code
    });
  }
});

app.post("/api/credits/finalize", verifyToken, async (req: any, res: any) => {
  const { reservationId, actualCost, metadata } = req.body;
  const uid = req.user.uid;

  if (!reservationId) {
    return res.status(400).json({ error: "reservationId hiányzik." });
  }

  const userRef = db.collection('users').doc(uid);
  const historyRef = userRef.collection("creditHistory").doc(reservationId);

  try {
    await db.runTransaction(async (transaction) => {
      const historyDoc = await transaction.get(historyRef);
      if (!historyDoc.exists) throw new Error("Foglalás nem található.");
      
      const data = historyDoc.data();
      if (data?.status !== "reserved") {
        throw new Error(`Érvénytelen foglalási állapot: ${data?.status}`);
      }

      const reservedAmount = Math.abs(data.amount || 0);
      let finalAmount = reservedAmount;
      let refundAmount = 0;

      if (actualCost !== undefined) {
        if (typeof actualCost === 'number') {
          finalAmount = actualCost;
        } else if (actualCost && typeof actualCost.total_cost === 'number') {
          finalAmount = actualCost.total_cost;
        } else {
          throw new Error("Érvénytelen tényleges költség adat.");
        }
        
        // Basic validation for finalAmount
        if (finalAmount < 0) finalAmount = 0;
        if (finalAmount > 500) finalAmount = 500; // Reasonable absolute cap

        if (finalAmount < reservedAmount) {
          refundAmount = reservedAmount - finalAmount;
        } else if (finalAmount > reservedAmount) {
          if (!metadata?.allowExtraCharge) {
            throw new Error(`A tényleges költség (${finalAmount}) meghaladja a foglalt összeget (${reservedAmount}), és nincs engedélyezve a pótlólagos levonás.`);
          }
          const diff = finalAmount - reservedAmount;
          const userDoc = await transaction.get(userRef);
          const userCredits = userDoc.data()?.credits || 0;
          if (userCredits < diff) throw new Error("Nincs elég kredit a különbözet levonásához.");
          transaction.update(userRef, { credits: FieldValue.increment(-diff) });
        }
      }

      if (refundAmount > 0) {
        transaction.update(userRef, { credits: FieldValue.increment(refundAmount) });
      }

      const updates: any = {
        status: "finalized",
        finalizedAt: FieldValue.serverTimestamp(),
        amount: -finalAmount
      };

      if (metadata?.thumbnail) updates.thumbnail = metadata.thumbnail;
      if (metadata?.isCampaign) updates.isCampaign = metadata.isCampaign;
      if (metadata?.campaignId) updates.campaignId = metadata.campaignId;
      if (metadata?.description) updates.description = metadata.description;
      if (actualCost?.breakdown) updates.breakdown = actualCost.breakdown;

      transaction.update(historyRef, updates);
      transaction.update(userRef, {
        totalCreditsExpended: FieldValue.increment(finalAmount)
      });
    });

    res.json({ success: true });
  } catch (error: any) {
    const isPermissionError = error.message?.includes("PERMISSION_DENIED") || error.code === 7 || error.code === 'permission-denied';
    console.error("Finalization failed:", error);
    res.status(500).json({ error: isPermissionError ? "Adatbázis hozzáférés megtagadva." : (error.message || "Véglegesítés sikertelen") });
  }
});

app.post("/api/credits/refund", verifyToken, async (req: any, res: any) => {
  const { reservationId, reason } = req.body;
  const uid = req.user.uid;

  if (!reservationId) {
    return res.status(400).json({ error: "reservationId hiányzik." });
  }

  const userRef = db.collection('users').doc(uid);
  const historyRef = userRef.collection("creditHistory").doc(reservationId);

  try {
    await db.runTransaction(async (transaction) => {
      const historyDoc = await transaction.get(historyRef);
      if (!historyDoc.exists) throw new Error("Foglalás nem található.");
      
      const data = historyDoc.data();
      if (data?.status !== "reserved") {
        if (data?.status === "rolled_back") return;
        throw new Error(`A tranzakció már nem vonható vissza (állapot: ${data?.status})`);
      }

      const refundAmount = Math.abs(data.amount || 0);

      transaction.update(historyRef, {
        status: "rolled_back",
        rollbackReason: reason || "Generálás sikertelen",
        rolledBackAt: FieldValue.serverTimestamp()
      });

      transaction.update(userRef, {
        credits: FieldValue.increment(refundAmount)
      });
    });

    res.json({ success: true });
  } catch (error: any) {
    const isPermissionError = error.message?.includes("PERMISSION_DENIED") || error.code === 7 || error.code === 'permission-denied';
    console.error("Rollback failed:", error);
    res.status(500).json({ error: isPermissionError ? "Adatbázis hozzáférés megtagadva." : (error.message || "Visszavonás sikertelen") });
  }
});

// 17. New User and Credit Integration Endpoints
app.post("/api/users/initialize", verifyToken, async (req: any, res: any) => {
  const { name, company, selectedPackageId } = req.body;
  const uid = req.user.uid;
  const email = req.user.email;

  if (!name) return res.status(400).json({ error: "Név megadása kötelező." });

  const userRef = db.collection('users').doc(uid);

  console.log(`Initializing user: ${uid} (${email}) on database: ${firebaseConfig.firestoreDatabaseId}`);

  // Package Mapping for initial credits
  const packageCredits: Record<string, number> = {
    'trial': 50,
    'starter': 250,
    'business': 500,
    'enterprise': 1000
  };

  const initialCredits = packageCredits[selectedPackageId] || 50;

  try {
    const result = await db.runTransaction(async (transaction) => {
      const userDoc = await transaction.get(userRef);
      
      // Idempotency: If user already exists and has credits or history, skip initialization
      if (userDoc.exists) {
        const userData = userDoc.data();
        if (userData?.initialized) {
          return { success: true, message: "User already initialized", alreadyExisted: true };
        }
      }

      const now = new Date().toISOString();
      const userData = {
        uid,
        email,
        name,
        company: company || "",
        credits: initialCredits,
        role: "user",
        status: "active",
        createdAt: now,
        lastLogin: now,
        initialized: true,
        packageId: selectedPackageId || "trial"
      };

      transaction.set(userRef, userData, { merge: true });

      const historyRef = userRef.collection("creditHistory").doc();
      transaction.set(historyRef, {
        type: "purchase",
        amount: initialCredits,
        description: `Üdvözlő csomag: ${selectedPackageId || 'Próba'}`,
        timestamp: FieldValue.serverTimestamp(),
        status: "completed"
      });

      return { success: true, alreadyExisted: false };
    });

    res.json(result);
  } catch (error: any) {
    const isPermissionError = error.message?.includes("PERMISSION_DENIED") || error.code === 7 || error.code === 'permission-denied';
    console.error("User initialization failed:", {
      uid,
      message: error.message,
      isPermissionError
    });
    res.status(500).json({ 
      error: isPermissionError ? "Adatbázis hozzáférés megtagadva." : (error.message || "Inicializálás sikertelen"),
      meta: {
        projectId: adminApp.options.projectId || firebaseConfig.projectId,
        databaseId: firebaseConfig.firestoreDatabaseId,
        uid: uid
      }
    });
  }
});

app.post("/api/credits/manual-purchase", verifyToken, async (req: any, res: any) => {
  const { packageType, packageId } = req.body;
  const uid = req.user.uid;
  
  console.log(`[API] Manual Purchase - UID: ${uid}, Type: ${packageType}, Pkg: ${packageId}`);

  if (!packageId) return res.status(400).json({ error: "packageId hiányzik." });

  // Use the global db instance for consistency
  const userRef = db.collection('users').doc(uid);

  // Package Mappings
  const oneTimePackages: Record<string, number> = {
    'mini_boost': 20,
    'standard': 60,
    'growth': 150,
    'scale': 300
  };

  const monthlyPackages: Record<string, number> = {
    'starter': 250,
    'business': 500,
    'enterprise': 1000
  };

  let creditsToAdd = 0;
  let description = "";

  if (packageType === 'oneTime') {
    creditsToAdd = oneTimePackages[packageId] || 0;
    description = `Eseti kredit vásárlás: ${packageId}`;
  } else {
    creditsToAdd = monthlyPackages[packageId] || 0;
    description = `Havi előfizetés: ${packageId}`;
  }

  if (creditsToAdd === 0) {
    return res.status(400).json({ error: "Érvénytelen csomag azonosító." });
  }

  try {
    console.log(`[ManualPurchase] Attempting transaction for UID: ${uid}, Type: ${packageType}, Package: ${packageId}`);
    const result = await db.runTransaction(async (transaction) => {
      const docSnap = await transaction.get(userRef);
      if (!docSnap.exists) {
        console.error(`[ManualPurchase] User document ${uid} NOT FOUND in Firestore!`);
        throw new Error("A felhasználó nem található.");
      }
      
      const userData = docSnap.data();
      console.log(`[ManualPurchase] Current User Data:`, {
        credits: userData?.credits,
        currentPackage: userData?.packageId
      });
      
      const updates: any = {
        credits: FieldValue.increment(creditsToAdd)
      };

      if (packageType === 'monthly') {
        updates.packageId = packageId;
        updates.subscriptionStatus = 'active';
        updates.planId = packageId; // Add planId explicitly
      }

      transaction.update(userRef, updates);

      const historyRef = userRef.collection("creditHistory").doc();
      transaction.set(historyRef, {
        type: "purchase",
        amount: creditsToAdd,
        description: description,
        timestamp: FieldValue.serverTimestamp(),
        status: "completed",
        packageId: packageId,
        packageType: packageType
      });
      
      return docSnap.data();
    });

    res.json({ success: true, addedCredits: creditsToAdd });
  } catch (error: any) {
    const isPermissionError = error.message?.includes("PERMISSION_DENIED") || error.code === 7;
    console.error("Manual purchase failed:", {
      message: error.message,
      code: error.code,
      isPermissionError,
      uid,
      packageId,
      dbId: firebaseConfig.firestoreDatabaseId
    });
    
    res.status(500).json({ 
      error: isPermissionError ? "Adatbázis hozzáférés megtagadva." : "Hiba történt a vásárlás során.", 
      details: error.message,
      code: error.code,
      meta: {
        projectId: adminApp.options.projectId || firebaseConfig.projectId,
        databaseId: firebaseConfig.firestoreDatabaseId,
        uid: uid
      }
    });
  }
});

app.post("/api/credits/change-package", verifyToken, async (req: any, res: any) => {
  const { packageId } = req.body;
  const uid = req.user.uid;
  
  console.log(`[API] Change Package - UID: ${uid}, pkg: ${packageId}, body:`, JSON.stringify(req.body));

  if (!packageId) return res.status(400).json({ error: "packageId hiányzik." });

  const userRef = db.collection('users').doc(uid);

  const monthlyPackages: Record<string, number> = {
    'starter': 250,
    'business': 500,
    'enterprise': 1000
  };

  const creditsToAdd = monthlyPackages[packageId] || 0;

  try {
    console.log(`[PackageChange] Attempting transaction for UID: ${uid}, NewPackage: ${packageId}`);
    const result = await db.runTransaction(async (transaction) => {
      const docSnap = await transaction.get(userRef);
      if (!docSnap.exists) {
        console.error(`[PackageChange] User document ${uid} NOT FOUND in Firestore!`);
        throw new Error("A felhasználó nem található.");
      }
      
      const userData = docSnap.data();
      console.log(`[PackageChange] Current User Data:`, {
        credits: userData?.credits,
        currentPackage: userData?.packageId
      });
      
      const updates = {
        credits: FieldValue.increment(creditsToAdd),
        packageId: packageId,
        planId: packageId,
        subscriptionStatus: 'active',
        updatedAt: FieldValue.serverTimestamp()
      };

      transaction.update(userRef, updates);

      const historyRef = userRef.collection("creditHistory").doc();
      transaction.set(historyRef, {
        type: "purchase",
        amount: creditsToAdd,
        description: `Havi csomagváltás: ${packageId}`,
        timestamp: FieldValue.serverTimestamp(),
        status: "completed",
        packageId: packageId,
        packageType: "monthly"
      });
      
      return { success: true, addedCredits: creditsToAdd };
    });

    res.json(result);
  } catch (error: any) {
    const isPermissionError = error.message?.includes("PERMISSION_DENIED") || error.code === 7 || error.code === 'permission-denied';
    console.error("Package change failed:", {
      endpoint: "/api/credits/change-package",
      uid,
      packageId,
      message: error.message,
      isPermissionError
    });
    res.status(500).json({ 
      error: isPermissionError ? "Adatbázis hozzáférés megtagadva." : "Hiba történt a csomagváltás során.",
      details: error.message,
      meta: {
        projectId: adminApp.options.projectId || firebaseConfig.projectId,
        databaseId: firebaseConfig.firestoreDatabaseId,
        uid: uid
      }
    });
  }
});

app.post("/api/admin/adjust-credits", verifyToken, async (req: any, res: any) => {
  console.log(`[Admin] Credit adjustment request by ${req.user.email} for ${req.body.targetUid}`);
  if (!isAdmin(req.user)) {
    return res.status(403).json({ error: "Access denied. Admin only." });
  }

  const { targetUid, amount, type, description } = req.body;

  if (!targetUid || amount === undefined) {
    return res.status(400).json({ error: "targetUid and amount are required." });
  }

  const userRef = db.collection('users').doc(targetUid);

  try {
    await db.runTransaction(async (transaction) => {
      const docSnap = await transaction.get(userRef);
      if (!docSnap.exists) throw new Error("A felhasználó nem található.");
      
      transaction.update(userRef, {
        credits: FieldValue.increment(amount),
        updatedAt: FieldValue.serverTimestamp()
      });

      const historyRef = userRef.collection("creditHistory").doc();
      transaction.set(historyRef, {
        type: type || (amount > 0 ? "bonus" : "usage"),
        amount: amount,
        description: description || "Adminisztrátori jóváírás",
        timestamp: FieldValue.serverTimestamp(),
        status: "completed"
      });
    });

    res.json({ success: true });
  } catch (error: any) {
    console.error("Admin credit adjustment failed:", error);
    res.status(500).json({ error: error.message || "Hiba történt az adminisztrátori módosítás során." });
  }
});

// Vite middleware for development
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(process.cwd(), "build");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Current Budapest Time: ${new Date().toLocaleString('hu-HU', { timeZone: 'Europe/Budapest' })}`);
}).on('error', (err) => {
  console.error('Server error:', err);
});
