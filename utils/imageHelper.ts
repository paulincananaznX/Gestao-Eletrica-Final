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
        const MAX_WIDTH = 800;
        const scaleSize = MAX_WIDTH / img.width;
        
        // Only resize if width > 800
        const finalWidth = img.width > MAX_WIDTH ? MAX_WIDTH : img.width;
        const finalHeight = img.width > MAX_WIDTH ? img.height * scaleSize : img.height;

        canvas.width = finalWidth;
        canvas.height = finalHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject('Canvas context failed');
          return;
        }
        
        ctx.drawImage(img, 0, 0, finalWidth, finalHeight);
        
        // Return compressed Base64 (JPEG, 0.8 quality)
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};