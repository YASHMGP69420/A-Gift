import { useEffect } from 'react';

/**
 * Preloads portrait image URLs on mount so 2000ms editorial crossfades remain flicker-free.
 */
export function usePreloadImages(urls: readonly string[]): void {
  const key = urls.join('|');

  useEffect(() => {
    if (typeof Image === 'undefined' || urls.length === 0) {
      return;
    }

    const images = urls.map((url) => {
      const img = new Image();
      img.src = url;
      return img;
    });

    return () => {
      images.forEach((img) => {
        img.src = '';
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
