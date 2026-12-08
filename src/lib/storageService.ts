import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './firebase';

/**
 * Generates an automatic sequential Product ID like YUK-2026-1007.
 */
export function generateProductId(existingIds: string[]): string {
  const year = new Date().getFullYear();
  let maxNum = 1000;

  for (const id of existingIds) {
    const match = id.match(/(\d+)$/);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (!Number.isNaN(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  return `YUK-${year}-${maxNum + 1}`;
}

/**
 * Compresses an image File to a lightweight Data URL for local preview/persistence.
 */
function compressImageToDataUrl(file: File, maxDim = 960, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads one or multiple product images to Firebase Storage (when configured)
 * or converts them to optimized Data URLs in local sandbox mode.
 */
export async function uploadProductImages(
  files: File[],
  productId: string
): Promise<string[]> {
  const results: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (isFirebaseConfigured && storage) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storageRef = ref(storage, `products/${productId}/${Date.now()}-${i}-${safeName}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      results.push(url);
    } else {
      const dataUrl = await compressImageToDataUrl(file);
      results.push(dataUrl);
    }
  }

  return results;
}
