import { db } from '../firebase/firebase';
import { doc, setDoc, updateDoc, deleteField } from 'firebase/firestore';

export const syncCalendarSummary = async (
  userId: string,
  brandKitId: string,
  postId: string,
  postData: any, // Pass null to delete
  originalPlatform?: string
) => {
  try {
    if (!userId) return;
    const actualBrandKitId = brandKitId || "default";
    const dateToUse = (postData && postData.createdAt) 
       ? new Date(postData.createdAt) 
       : new Date();
       
    const yearMonth = `${dateToUse.getFullYear()}_${String(dateToUse.getMonth() + 1).padStart(2, '0')}`;
    const docId = yearMonth;
    
    const summaryRef = doc(db, `users/${userId}/calendar_summaries`, docId);

    const platform = (postData && postData.platform) ? postData.platform : originalPlatform;
    const postKey = `${actualBrandKitId}_${platform}_${postId}`;

    if (!postData) {
      // Delete operation
      await updateDoc(summaryRef, {
        [`posts.${postKey}`]: deleteField()
      }).catch(() => {});
      return;
    }

    let titleSnippet = postData.title || "";
    if (!titleSnippet && postData.content) {
      titleSnippet = postData.content.substring(0, 100);
    }
    if (titleSnippet.length > 100) titleSnippet = titleSnippet.substring(0, 100) + '...';

    const hasImage = !!postData.image || Boolean(postData.slides && postData.slides.length > 0) || !!postData.coverImage;
    const imageUrl = postData.image || (postData.slides && postData.slides.length > 0 ? postData.slides[0].image : null) || postData.coverImage || null;

    const summaryItem = {
      id: postId,
      platform,
      brandKitId: actualBrandKitId,
      status: postData.status || "piszkozat",
      createdAt: dateToUse.toISOString(),
      scheduledAt: postData.scheduledAt || null,
      titleSnippet,
      hasImage,
      imageUrl,
      type: postData.type || "Generált tartalom"
    };

    try {
       await updateDoc(summaryRef, {
         [`posts.${postKey}`]: summaryItem
       });
    } catch (e: any) {
       if (e.code === 'not-found') {
         await setDoc(summaryRef, {
            yearMonth,
            posts: {
              [postKey]: summaryItem
            }
         });
       } else {
         throw e;
       }
    }
  } catch (err) {
    console.error("Failed to sync calendar summary:", err);
  }
};
