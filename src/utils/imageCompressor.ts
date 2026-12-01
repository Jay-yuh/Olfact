/**
 * Client-side bottle photo compression utility
 * Reduces 5MB+ smartphone camera photos to ~30-60KB WebP/JPEG data URLs
 * suitable for local IndexedDB storage.
 */
export async function compressBottlePhoto(
  file: File,
  maxDimension = 720,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    // Basic file validation
    if (!file.type.startsWith('image/')) {
      reject(new Error('Selected file is not an image'));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error('Failed to read image file'));
    };

    reader.onload = (event) => {
      const img = new Image();

      img.onerror = () => {
        reject(new Error('Failed to load image for compression'));
      };

      img.onload = () => {
        try {
          let { width, height } = img;

          // Maintain aspect ratio while clamping to maxDimension
          if (width > maxDimension || height > maxDimension) {
            if (width > height) {
              height = Math.round((height * maxDimension) / width);
              width = maxDimension;
            } else {
              width = Math.round((width * maxDimension) / height);
              height = maxDimension;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            // Fallback to original data URL if 2D context is unavailable
            resolve(event.target?.result as string);
            return;
          }

          // Apply slight sharpening / quality smoothing
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          // Draw scaled image
          ctx.drawImage(img, 0, 0, width, height);

          // Prefer image/webp for optimal compression, fallback to image/jpeg
          const mimeType = 'image/jpeg';
          const compressedDataUrl = canvas.toDataURL(mimeType, quality);

          resolve(compressedDataUrl);
        } catch {
          // Fallback to original if canvas fails
          resolve(event.target?.result as string);
        }
      };

      img.src = event.target?.result as string;
    };

    reader.readAsDataURL(file);
  });
}
