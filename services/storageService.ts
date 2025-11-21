import { APP_STORAGE_KEY, COMPRESS_MAX_WIDTH } from '../constants';
import { ParkingSession } from '../types';

export const saveSession = (session: ParkingSession): void => {
  try {
    localStorage.setItem(APP_STORAGE_KEY, JSON.stringify(session));
  } catch (e) {
    console.error("Storage failed, likely quota exceeded", e);
    alert("Storage full! We couldn't save your parking spot locally. Please clear some space.");
  }
};

export const getSession = (): ParkingSession | null => {
  const stored = localStorage.getItem(APP_STORAGE_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const clearSession = (): void => {
  localStorage.removeItem(APP_STORAGE_KEY);
};

// Utility to compress image before storage to avoid 5MB localStorage limit
export const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const scaleSize = COMPRESS_MAX_WIDTH / img.width;
        // Only resize if width > COMPRESS_MAX_WIDTH
        const finalScale = scaleSize < 1 ? scaleSize : 1;
        
        canvas.width = img.width * finalScale;
        canvas.height = img.height * finalScale;
        
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // Compress to JPEG 0.7 quality
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};
