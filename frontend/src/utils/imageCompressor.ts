/**
 * Utility for client-side image compression and downscaling using HTML5 <canvas>.
 * Scales incoming image files or image URLs to a maximum dimension (default: 1600px)
 * preserving aspect ratio, and exports as image/jpeg at 0.8 quality for storage safety.
 */
export async function compressImage(
  input: File | string,
  maxDimension = 1600,
  quality = 0.8
): Promise<string> {
  return new Promise((resolve, reject) => {
    const processImageSource = (src: string) => {
      const img = new Image();
      // Allow crossOrigin loading if remote URL
      if (!src.startsWith('data:')) {
        img.crossOrigin = 'anonymous';
      }

      img.onload = () => {
        let { width, height } = img;

        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('Failed to obtain canvas 2D context for image optimization.'));
        }

        ctx.drawImage(img, 0, 0, width, height);

        try {
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        } catch (canvasErr) {
          // If tainted canvas due to CORS on remote URL, try fetching as blob if not already data:
          if (typeof input === 'string' && input.startsWith('http')) {
            fetch(input)
              .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.blob();
              })
              .then((blob) => {
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === 'string') {
                    // Try re-processing with clean blob data URL
                    processImageSource(reader.result);
                  } else {
                    reject(canvasErr);
                  }
                };
                reader.onerror = () => reject(canvasErr);
                reader.readAsDataURL(blob);
              })
              .catch(() => reject(canvasErr));
          } else {
            reject(canvasErr);
          }
        }
      };

      img.onerror = (err) => reject(new Error(`Failed to decode image: ${err}`));
      img.src = src;
    };

    if (input instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        if (!src) {
          return reject(new Error('Failed to read file as data URL.'));
        }
        processImageSource(src);
      };
      reader.onerror = (err) => reject(err);
      reader.readAsDataURL(input);
    } else if (typeof input === 'string') {
      processImageSource(input);
    } else {
      reject(new Error('Invalid image input: expected File or image URL string.'));
    }
  });
}
