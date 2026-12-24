const ORIGINAL = /^\/images\/(warli|madhubani|gond|kalamkari|phad)\/([\w-]+)\.jpg$/;

/**
 * The lighter copy of an artwork, for cards and thumbnails.
 * Originals in public/images have theirs in public/images/light/card, and photos in public/art
 * have theirs in public/art/small. Other pictures are returned as they are.
 */
export const smallArt = (src: string): string => {
  if (ORIGINAL.test(src)) return src.replace(ORIGINAL, '/images/light/card/$1/$2.webp');
  return src.startsWith('/art/') && !src.startsWith('/art/small/') ? src.replace('/art/', '/art/small/') : src;
};

/** A lighter copy that is large enough to fill a page. The original is only loaded when a picture is opened. */
export const pageArt = (src: string): string => src.replace(ORIGINAL, '/images/light/page/$1/$2.webp');
