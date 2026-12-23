/**
 * The lighter copy of an artwork photo, for cards and thumbnails.
 * Every file in public/art has one in public/art/small. Other pictures are returned as they are.
 */
export const smallArt = (src: string): string =>
  src.startsWith('/art/') && !src.startsWith('/art/small/') ? src.replace('/art/', '/art/small/') : src;
