import { db } from "../firebase/firebase";
import { collection, getDocs, query, orderBy, limit } from "firebase/firestore";

export interface SystemIntelligence {
  intelligence: string;
  category: string;
  platform: string;
  createdAt: any;
}

export const getSystemIntelligence = async (platform: string, maxItems: number = 5): Promise<string> => {
  try {
    const q = query(
      collection(db, "system_intelligence"),
      orderBy("createdAt", "desc"),
      limit(20) // Get recent 20 to filter effectively
    );

    const snap = await getDocs(q);
    const lessons = snap.docs
      .map(doc => doc.data() as SystemIntelligence)
      .filter(l => l.platform === platform || l.platform === "general")
      .slice(0, maxItems) // Keep only the most recent relevant ones
      .map(l => `- ${l.intelligence}`)
      .join("\n");

    return lessons ? `\n\nTapasztalatok a korábbi felhasználói visszajelzések alapján:\n${lessons}` : "";
  } catch (error) {
    console.error("Error fetching system intelligence:", error);
    return "";
  }
};
