import { db, auth } from "../firebase/firebase";
import { doc, getDoc, updateDoc, addDoc, collection, serverTimestamp } from "firebase/firestore";
import { GeneratedContent } from "../types";
import { callAIBackend } from "./aiUtils";

export const analyzeAndRespondToTicket = async (ticketId: string, subject: string, message: string, postItem?: Partial<GeneratedContent> | null) => {
  try {
    let postContext = "";
    let originalPost: Partial<GeneratedContent> | null = null;
    let postPath = "";

    if (postItem?.id) {
      const userId = (postItem as any).userId || auth.currentUser?.uid;
      const brandKitId = (postItem as any).brandKitId;
      const platform = postItem.platform;
      const postId = postItem.id;

      originalPost = { ...postItem };
      postContext = `
A hibajegy egy generált posztot (ID: ${postId}) érint:
Platform: ${postItem.platform}
Típus: ${postItem.type || "Ismeretlen"}
Tartalom:
${postItem.content}
${postItem.sourceContent ? `\nEREDETI FORRÁS/UTASÍTÁS:\n${postItem.sourceContent}` : ""}
`;

      if (userId && brandKitId && platform && postId && !postId.startsWith("campaign_")) {
        postPath = `users/${userId}/brandKits/${brandKitId}/${platform}/${postId}`;
        try {
          const postDoc = await getDoc(doc(db, postPath));
          if (postDoc.exists()) {
            originalPost = { id: postDoc.id, ...postDoc.data() } as GeneratedContent;
            postContext = `
A hibajegy egy konkrét generált posztot (ID: ${postId}) érint:
Platform: ${originalPost.platform}
Típus: ${originalPost.type}
Eredeti tartalom:
${originalPost.content}
${originalPost.sourceContent ? `\nEREDETI FORRÁS/UTASÍTÁS:\n${originalPost.sourceContent}` : ""}
${originalPost.researchContent ? `\nAUKTÁLIS KUTATÁSI ADATOK:\n${originalPost.researchContent}` : ""}
`;
          }
        } catch (e) {
          console.warn("Could not fetch post from Firestore, using passed postItem data", e);
        }
      }
    }

    const systemInstruction = `
Te egy SmartPhases Stúdió nevű ügynökség mesterséges intelligencia alapú ügyfélszolgálati ügynöke és minőségellenőrző mérnöke vagy.
A feladatod, hogy elemezz egy beérkező hibajegyet (support ticket).

1. Döntsd el, hogy a felhasználó által jelzett hiba automatikusan javítható-e (pl. hangnem módosítás, hossz rövidítése, hashtag-ek eltávolítása, helyesírási hiba, stílusbeli finomítás).
2. Ha javítható, generáld le a javított változatot.
3. Ha nem javítható automatikusan (pl. funkcionális hiba, számlázási kérdés, bonyolult stratégiai kérés), válaszolj a megadott fallback üzenettel.
4. Tanulási adatok összefoglalása: Készíts egy nagyon rövid, ÉRTÉKES és ÁLTALÁNOS leírást arról, hogy mi volt a hiba és mi a megoldás. Kerüld a konkrét neveket vagy eset-specifikus adatokat. Csak olyan tanulságot írj, ami minden felhasználónál érvényes lehet!

KIMENETI FORMÁTUM (JSON):
{
  "canAutoFix": boolean,
  "aiResponse": string,
  "fixedContent": string | null,
  "category": "tone" | "length" | "grammar" | "style" | "other",
  "learningSummary": string
}

FALLBACK ÜZENET: "Jobban utána nézünk a problémának és még jelentkezünk."
`;

    const prompt = `
Hibajegy tárgya: ${subject}
Felhasználó üzenete: ${message}
${postContext}
`;

    const resultData = await callAIBackend({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(resultData.data.text);

    // 1. Add AI response message to the ticket
    const ticketRef = doc(db, "tickets", ticketId);
    const ticketSnap = await getDoc(ticketRef);
    if (ticketSnap.exists()) {
      const currentMessages = ticketSnap.data().messages || [];
      const aiMsg = {
        id: `ai_${Date.now()}`,
        senderId: "system_ai",
        senderRole: "admin",
        content: result.aiResponse,
        createdAt: new Date().toISOString()
      };
      
      await updateDoc(ticketRef, {
        messages: [...currentMessages, aiMsg],
        status: result.canAutoFix ? "closed" : "in_progress",
        updatedAt: new Date().toISOString()
      });
    }

    // 2. Save "Intelligence" for future learning - only if actually useful
    if (result.learningSummary && result.learningSummary.length > 5) {
      await addDoc(collection(db, "system_intelligence"), {
        ticketId,
        associatedPostId: postItem?.id || null,
        problem: message,
        originalContent: originalPost?.content || null,
        sourceContent: originalPost?.sourceContent || null,
        fixedContent: result.fixedContent,
        category: result.category,
        intelligence: result.learningSummary,
        platform: originalPost?.platform || "general",
        createdAt: serverTimestamp()
      });
    }

    // 3. Update the post if it was fixed (Testing phase automation)
    if (result.canAutoFix && postPath && result.fixedContent) {
        const postRef = doc(db, postPath);
        await updateDoc(postRef, {
            content: result.fixedContent,
            adminEdited: true,
            editedByAdminAt: new Date().toISOString()
        });
    }

    return result;

  } catch (error) {
    console.error("AI Support Agent error:", error);
    // Fallback if AI fails
    const ticketRef = doc(db, "tickets", ticketId);
    await updateDoc(ticketRef, {
        messages: [
            {
                id: `ai_err_${Date.now()}`,
                senderId: "system_ai",
                senderRole: "admin",
                content: "Jobban utána nézünk a problémának és még jelentkezünk. (AI hiba)",
                createdAt: new Date().toISOString()
            }
        ],
        status: "in_progress",
        updatedAt: new Date().toISOString()
    });
  }
};
