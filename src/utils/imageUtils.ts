import { ref, uploadString, getDownloadURL, FirebaseStorage } from 'firebase/storage';

export const resizeImage = async (base64Image: string, maxWidth: number = 800, quality: number = 0.7): Promise<string> => {
  if (typeof document === 'undefined') {
    console.warn('document is not defined, skipping image resize (likely running in Node.js)');
    return base64Image;
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Enable CORS for external images to avoid "tainted canvas" error
    if (!base64Image.startsWith('data:')) {
      img.crossOrigin = "anonymous";
    }
    img.src = base64Image;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height *= maxWidth / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = reject;
  });
};

export const uploadImageToStorage = async (storage: FirebaseStorage, base64String: string, path: string): Promise<string> => {
  try {
    const storageRef = ref(storage, path);
    await uploadString(storageRef, base64String, 'data_url');
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    console.error("Error uploading image to storage:", error);
    // Fallback to base64 if storage fails
    return base64String;
  }
};
