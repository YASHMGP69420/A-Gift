import { useEffect, useRef, type CSSProperties } from 'react';
import { useTheme } from '../../context/ThemeContext';
import { scheduleFrame, subscribeScroll } from '../../services/frameHub';

const BIRTHDAY_COLLAGE_ROWS: ReadonlyArray<{
  id: string;
  direction: 'left' | 'right';
  duration: number;
  photos: readonly string[];
}> = [
  {
    id: 'row-1',
    direction: 'left',
    duration: 42,
    photos: [
      '/images/originals/sip18.webp',
      '/images/originals/sip31.webp',
      '/images/originals/sip17.webp',
      '/images/originals/sip32.webp',
      '/images/originals/sip11.webp',
    ],
  },
  {
    id: 'row-2',
    direction: 'right',
    duration: 48,
    photos: [
      '/images/originals/sip4.webp',
      '/images/originals/sip27.webp',
      '/images/originals/sip28.webp',
      '/images/originals/sip25.webp',
      '/images/originals/sip16.webp',
    ],
  },
  {
    id: 'row-3',
    direction: 'left',
    duration: 44,
    photos: [
      '/images/originals/sip13.webp',
      '/images/originals/sip21.webp',
      '/images/originals/sip22.webp',
      '/images/originals/sip5.webp',
      '/images/originals/sip14.webp',
    ],
  },
];

export interface SilkBackgroundProps {
  isBirthdayMode?: boolean;
}

export function hexToRgbNormalized(hex: string): [number, number, number] {
  const cleaned = hex.trim().replace(/^#/, '');

  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    const r = parseInt(cleaned[0] + cleaned[0], 16) / 255;
    const g = parseInt(cleaned[1] + cleaned[1], 16) / 255;
    const b = parseInt(cleaned[2] + cleaned[2], 16) / 255;
    return [r, g, b];
  }

  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    const r = parseInt(cleaned.slice(0, 2), 16) / 255;
    const g = parseInt(cleaned.slice(2, 4), 16) / 255;
    const b = parseInt(cleaned.slice(4, 6), 16) / 255;
    return [r, g, b];
  }

  return [0.5, 0.5, 0.5];
}

export function SilkBackground({ isBirthdayMode = false }: SilkBackgroundProps = {}) {
  const silkLayerRef = useRef<HTMLDivElement | null>(null);
  const scrimLayerRef = useRef<HTMLDivElement | null>(null);
  const collageLayerRef = useRef<HTMLDivElement | null>(null);
  const { prefersReducedMotion } = useTheme();
  const lastFactorRef = useRef(-1);

  const syncScrollOverlays = () => {
    if (typeof window === 'undefined') {
      return;
    }
    const vh = Math.max(window.innerHeight, 1);
    const threshold = Math.max(vh * 0.65, 320);
    const factor = Math.min(Math.max(window.scrollY / threshold, 0), 1);

    if (collageLayerRef.current) {
      const midY = vh * 0.5;
      const heroExitProgress = Math.min(
        Math.max(window.scrollY / Math.max(vh * 0.95, 1), 0),
        1,
      );

      // Smoothly suppress the collage behind In Her Own Light, Make a Wish, and Lookbook.
      const trib = document.getElementById('birthday-tribute')?.getBoundingClientRect();
      const look = document.getElementById('lookbook')?.getBoundingClientRect();
      let quietFactor = 1;
      if (trib && look) {
        const fadeOutStart = trib.top - vh * 0.25;
        const fadeOutEnd = trib.top + vh * 0.15;
        const fadeInStart = look.bottom - vh * 0.55;
        const fadeInEnd = look.bottom + vh * 0.1;

        if (midY >= fadeOutEnd && midY <= fadeInStart) {
          quietFactor = 0;
        } else if (midY > fadeOutStart && midY < fadeOutEnd) {
          quietFactor = 1 - (midY - fadeOutStart) / Math.max(1, fadeOutEnd - fadeOutStart);
        } else if (midY > fadeInStart && midY < fadeInEnd) {
          quietFactor = (midY - fadeInStart) / Math.max(1, fadeInEnd - fadeInStart);
        }
      }

      const nextOpacity = (heroExitProgress * quietFactor * 0.14).toFixed(3);
      if (collageLayerRef.current.style.opacity !== nextOpacity) {
        collageLayerRef.current.style.opacity = nextOpacity;
      }
      const isHidden = Number(nextOpacity) <= 0.002;
      const nextPaused = isHidden ? 'true' : 'false';
      const nextVis = isHidden ? 'hidden' : 'visible';
      if (collageLayerRef.current.style.visibility !== nextVis) {
        collageLayerRef.current.style.visibility = nextVis;
      }
      if (collageLayerRef.current.getAttribute('data-paused') !== nextPaused) {
        collageLayerRef.current.setAttribute('data-paused', nextPaused);
      }
    }

    if (Math.abs(factor - lastFactorRef.current) < 0.001) {
      return;
    }
    lastFactorRef.current = factor;
    const baseOpacity = prefersReducedMotion ? 0.36 : 0.44;
    if (silkLayerRef.current) {
      silkLayerRef.current.style.opacity = (baseOpacity + factor * 0.14).toFixed(3);
    }
    if (scrimLayerRef.current) {
      scrimLayerRef.current.style.opacity = (factor * 0.38).toFixed(3);
    }
  };

  useEffect(() => {
    syncScrollOverlays();
    if (typeof window === 'undefined') {
      return undefined;
    }
    let cancelScrollFrame: (() => void) | null = null;
    const onScroll = () => {
      if (cancelScrollFrame) return;
      cancelScrollFrame = scheduleFrame(() => {
        cancelScrollFrame = null;
        syncScrollOverlays();
      });
    };
    const unsubScroll = subscribeScroll(onScroll);
    return () => {
      cancelScrollFrame?.();
      cancelScrollFrame = null;
      unsubScroll();
    };
  }, [prefersReducedMotion]);

  const silkOpacity = prefersReducedMotion ? 0.36 : 0.44;

  return (
    <div
      aria-hidden="true"
      data-testid="silk-background"
      className="fixed inset-0 z-0 pointer-events-none bg-[#050408]"
    >
      <div
        ref={silkLayerRef}
        className="absolute inset-0 scale-105"
        style={{
          opacity: silkOpacity,
          transform: 'translateZ(0)',
          background:
            'radial-gradient(ellipse 78% 58% at 24% 22%, color-mix(in srgb, var(--accent-primary) 26%, transparent), transparent 64%), radial-gradient(ellipse 68% 52% at 76% 74%, color-mix(in srgb, var(--accent-secondary) 16%, transparent), transparent 68%), #050408',
        }}
      />
      {isBirthdayMode && (
        <div
          aria-hidden="true"
          data-testid="birthday-collage-backdrop"
          data-paused="true"
          ref={collageLayerRef}
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-0"
          style={{
            transform: 'translateZ(0) scale(1.015)',
            visibility: 'hidden',
            transition: 'opacity 700ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          <div className="flex h-full w-full -rotate-6 scale-125 flex-col justify-center gap-4">
            {BIRTHDAY_COLLAGE_ROWS.map((row) => (
              <div key={row.id} className="relative h-1/3 w-full overflow-hidden">
                <div
                  data-testid="birthday-collage-track"
                  data-direction={row.direction}
                  className={`birthday-collage-track flex h-full w-max gap-0 ${row.direction === 'right' ? 'birthday-collage-track--right' : 'birthday-collage-track--left'}`}
                  style={{ '--collage-duration': `${row.duration}s` } as CSSProperties}
                >
                  {[0, 1].map((dup) => (
                    <div key={dup} className="flex h-full shrink-0 gap-4 pr-4">
                      {row.photos.map((src) => (
                        <div
                          key={`${row.id}-${dup}-${src}`}
                          className="relative h-full w-[26vw] min-w-[220px] max-w-[380px] overflow-hidden rounded-2xl"
                        >
                          <img
                            src={src}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover object-[50%_25%]"
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div
        ref={scrimLayerRef}
        className="absolute inset-0 bg-[#050408]"
        style={{ opacity: prefersReducedMotion ? 0.35 : 0 }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 32%, rgba(5, 4, 8, 0.72) 74%, #050408 100%)',
        }}
      />
    </div>
  );
}
