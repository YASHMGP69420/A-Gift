import { useEffect, useState } from 'react';

let cachedGrainUrl: string | null = null;

function getNoiseTileUrl(): string | null {
  if (cachedGrainUrl) return cachedGrainUrl;
  if (typeof document === 'undefined') return null;

  try {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.floor(Math.random() * 255);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    cachedGrainUrl = canvas.toDataURL('image/png');
    return cachedGrainUrl;
  } catch {
    return null;
  }
}

export function FilmGrainOverlay() {
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(max-width: 767px)').matches;
  });
  const [tileUrl, setTileUrl] = useState<string | null>(cachedGrainUrl);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    setIsMobileViewport(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setIsMobileViewport(event.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  useEffect(() => {
    if (isMobileViewport) return;
    if (!tileUrl) {
      setTileUrl(getNoiseTileUrl());
    }
  }, [isMobileViewport, tileUrl]);

  if (isMobileViewport || !tileUrl) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 opacity-[0.032] will-change-transform"
      style={{
        transform: 'translateZ(0)',
        backgroundImage: `url(${tileUrl})`,
        backgroundRepeat: 'repeat',
        backgroundSize: '128px 128px',
      }}
    />
  );
}
