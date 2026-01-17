/**
 * Simulates expo-image-manipulator by resizing image to max 800px width
 * and compressing quality to 80% (0.8).
 */
export const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject('Canvas context failed');
          return;
        }

        // Strict limit: 100KB (approx 102400 bytes) to allow ~5-8 images per doc + data
        const MAX_BYTES = 100 * 1024;

        let width = img.width;
        let height = img.height;
        let quality = 0.7;
        let scale = 1.0;

        // Start with a reasonable max dimension
        if (width > 800) {
          scale = 800 / width;
          width = 800;
          height = height * scale;
        }

        let dataUrl = '';
        let attempts = 0;
        const MAX_ATTEMPTS = 8;

        // Iterative compression loop
        do {
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);

          dataUrl = canvas.toDataURL('image/jpeg', quality);

          // If still too big, reduce quality and/or dimensions
          if (dataUrl.length > MAX_BYTES) {
            quality -= 0.1;
            width *= 0.9;
            height *= 0.9;
          }

          attempts++;
        } while (dataUrl.length > MAX_BYTES && attempts < MAX_ATTEMPTS && quality > 0.1);

        console.log(`Compressed to: ${Math.round(dataUrl.length / 1024)}KB in ${attempts} attempts`);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};