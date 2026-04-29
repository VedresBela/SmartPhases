import { GoogleGenAI } from "@google/genai";
import toast from 'react-hot-toast';
import { resizeImage, uploadImageToStorage } from './imageUtils';
import { db, storage, auth } from '../firebase/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

// Initialize Gemini directly on the frontend as per gemini-api skill
const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API kulcs hiányzik. Kérlek ellenőrizd a beállításokat.");
  }
  return new GoogleGenAI({ apiKey });
};

export const callAIBackend = async (payload: any) => {
  const { model, contents, config, history } = payload;
  const ai = getAI();

  try {
    let response;
    if (history && Array.isArray(history)) {
      const chat = ai.chats.create({
        model: model || "gemini-3-flash-preview",
        config: config,
        history: history
      });
      response = await chat.sendMessage({ message: payload.prompt || contents });
    } else {
      response = await ai.models.generateContent({
        model: model || "gemini-3-flash-preview",
        contents: contents,
        config: config
      });
    }

    return { 
      success: true, 
      data: {
        text: response.text,
        functionCalls: response.functionCalls,
        candidates: response.candidates
      }
    };
  } catch (error: any) {
    console.error("Gemini AI frontend error:", error);
    throw new Error(error.message || "AI generálás sikertelen");
  }
};

export const saveAIGeneratedImageToMediaLibrary = async (userId: string, brandKitId: string, base64Image: string, prompt: string) => {
  try {
    // Generate a unique filename
    const uniqueFileName = `ai_${Date.now()}_${Math.random().toString(36).substring(2, 9)}.jpg`;
    const storagePath = `users/${userId}/brandKits/${brandKitId}/${uniqueFileName}`;
    
    // Upload to Storage
    const downloadURL = await uploadImageToStorage(storage, base64Image, storagePath);
    
    // Save to Firestore Media Library
    let name = (prompt || "").substring(0, 30);
    if ((prompt || "").length > 30) name += '...';
    name += '.jpg';

    await addDoc(collection(db, 'users', userId, 'brandKits', brandKitId, 'media'), {
      name: name,
      url: downloadURL,
      type: 'image',
      folderId: 'ai_generated',
      brandId: brandKitId,
      storagePath: storagePath,
      createdAt: serverTimestamp()
    });

    return downloadURL;
  } catch (error) {
    console.error("Error saving AI image to media library:", error);
    return base64Image;
  }
};

export const generateAIText = async (prompt: string, files?: { data: string, mimeType: string }[]) => {
  try {
    const parts: any[] = [{ text: prompt }];
    
    if (files && files.length > 0) {
      files.forEach(file => {
        parts.push({
          inlineData: {
            data: file.data,
            mimeType: file.mimeType
          }
        });
      });
    }

    const payload = {
      model: "gemini-3-flash-preview",
      contents: parts,
      config: {
        systemInstruction: "Te egy SmartPhases Stúdió nevű ügynökség professzionális social media és tartalommarketing szakértője vagy. A feladatod, hogy a megadott paraméterek alapján platform-specifikus, minőségi magyar nyelvű tartalmat generálj. A kimenetnek szigorúan követnie kell a választott platform elvárásait. KIZÁRÓLAG a végleges tartalmat add vissza, magyarázatok, variáció-számok vagy technikai megnevezések (pl. 'Perplexity', 'OpenAI', 'Gemini') nélkül. Ne utalj a használt technológiákra vagy a folyamatra."
      }
    };

    const result = await callAIBackend(payload);
    return result.data.text;
  } catch (error) {
    console.error("AI Text generation failed:", error);
    throw error;
  }
};

export const generateAIImage = async (prompt: string, aspectRatio: string = '1:1', userId?: string, brandKitId?: string) => {
  console.log(`Generating AI Image with prompt: "${prompt}" and aspect ratio: ${aspectRatio}`);
  
  try {
    const payload = {
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        imageConfig: {
          aspectRatio: aspectRatio as any
        }
      }
    };

    const result = await callAIBackend(payload);
    const response = result.data;

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        console.log("Image data found in response");
        const base64 = `data:image/png;base64,${part.inlineData.data}`;
        
        let finalImage = base64;
        try {
          finalImage = await resizeImage(base64, 800, 0.7);
        } catch (resizeError) {
          console.warn("Failed to resize AI image, using original", resizeError);
        }

        if (userId && brandKitId) {
          return await saveAIGeneratedImageToMediaLibrary(userId, brandKitId, finalImage, prompt);
        }

        return finalImage;
      }
    }
    console.warn("No image data found in AI response parts");
  } catch (error: any) {
    console.error("AI Image generation failed:", error);
    
    if (error?.message?.includes("timed out")) {
      toast.error("Kép generálása időtúllépés miatt megszakadt.");
    } else if (error?.message?.includes("quota") || error?.message?.includes("RESOURCE_EXHAUSTED")) {
      toast.error("Kép generálása sikertelen: Elérted a kvótát. Kérjük, próbáld újra később.");
    } else {
      toast.error("Hiba történt a kép generálása során.");
    }
  }
  return null;
};
