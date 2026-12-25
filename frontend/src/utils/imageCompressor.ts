/**
 * Pictures are stored inside the artwork's own database record, which firestore.rules limits
 * to 400,000 characters. This makes every picture small enough: first a little less quality,
 * then fewer pixels, until it fits.
 */
export const MAX_PICTURE_CHARS = 380_000;

const SIZES = [1400, 1200, 1000, 850, 700, 550];
const QUALITIES = [0.82, 0.72, 0.6, 0.5];

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This picture could not be opened.'));
    img.src = src;
  });

function drawAt(img: HTMLImageElement, longestSide: number): HTMLCanvasElement {
  const scale = Math.min(1, longestSide / Math.max(img.naturalWidth, img.naturalHeight, 1));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not prepare the picture.');
  // See-through parts become white, not black
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** WebP is about a third smaller. Browsers that cannot write it return a PNG instead. */
function encode(canvas: HTMLCanvasElement, quality: number): string {
  const webp = canvas.toDataURL('image/webp', quality);
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality);
}

export async function compressImage(input: File | string): Promise<string> {
  const src = input instanceof File ? URL.createObjectURL(input) : input;
  try {
    const img = await loadImage(src);
    for (const size of SIZES) {
      const canvas = drawAt(img, size);
      for (const quality of QUALITIES) {
        const picture = encode(canvas, quality);
        if (picture.length <= MAX_PICTURE_CHARS) return picture;
      }
    }
    throw new Error('This picture could not be made small enough. Please try another one.');
  } finally {
    if (input instanceof File) URL.revokeObjectURL(src);
  }
}
