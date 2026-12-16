import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useReducedMotion } from 'motion/react';
import { HERO_LOOKS } from '../data/looks';
import type { HeroLook } from '../data/types';
import { usePreloadImages } from '../hooks/usePreloadImages';

export interface ThemeContextValue {
  looks: readonly HeroLook[];
  activeLook: HeroLook | null;
  activeLookIndex: number;
  isManuallyPaused: boolean;
  isHoverPaused: boolean;
  isFocusPaused: boolean;
  isTabHidden: boolean;
  prefersReducedMotion: boolean;
  isAutoAdvanceActive: boolean;
  accentOverride: string | null;
  selectLook: (index: number) => void;
  togglePause: () => void;
  setHoverPaused: (paused: boolean) => void;
  setFocusPaused: (paused: boolean) => void;
  setAccentOverride: (hex: string | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: ReactNode;
  looks?: readonly HeroLook[];
  intervalMs?: number;
}

export function getSelectionForeground(
  accentHex: string,
  darkFallback = '#09090A',
  lightFallback = '#FFFFFF',
): string {
  const cleaned = accentHex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return darkFallback;
  }
  const r = parseInt(cleaned.slice(0, 2), 16) / 255;
  const g = parseInt(cleaned.slice(2, 4), 16) / 255;
  const b = parseInt(cleaned.slice(4, 6), 16) / 255;
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  return luminance > 0.36 ? darkFallback : lightFallback;
}

export function ThemeProvider({
  children,
  looks = HERO_LOOKS,
  intervalMs = 3000,
}: ThemeProviderProps) {
  const [activeLookIndex, setActiveLookIndex] = useState(0);
  const [isManuallyPaused, setIsManuallyPaused] = useState(false);
  const [isHoverPaused, setIsHoverPaused] = useState(false);
  const [isFocusPaused, setIsFocusPaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );

  const motionReduced = Boolean(useReducedMotion());
  const [mediaReduced, setMediaReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }

    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setMediaReduced(mql.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setMediaReduced(event.matches);
    };

    mql.addEventListener?.('change', handleChange);
    return () => {
      mql.removeEventListener?.('change', handleChange);
    };
  }, []);

  const prefersReducedMotion = motionReduced || mediaReduced;
  const [accentOverride, setAccentOverride] = useState<string | null>(null);

  const safeIndex = looks.length > 0 ? activeLookIndex % looks.length : -1;
  const activeLook = safeIndex >= 0 ? looks[safeIndex] : null;

  const isAutoAdvanceActive =
    !isManuallyPaused &&
    !isHoverPaused &&
    !isFocusPaused &&
    !isTabHidden &&
    !prefersReducedMotion &&
    looks.length > 1;

  const imageUrls = useMemo(() => looks.map((look) => look.imageUrl), [looks]);
  usePreloadImages(imageUrls);

  // Sync active look's WCAG-safe dress palette to :root CSS @property tokens
  useEffect(() => {
    if (!activeLook || typeof document === 'undefined') {
      return;
    }

    const root = document.documentElement.style;
    const resolvedAccent = accentOverride ?? activeLook.palette.accentPrimary;
    root.setProperty('--surface-tint', activeLook.palette.surfaceTint);
    root.setProperty('--surface-glass', activeLook.palette.surfaceGlass);
    root.setProperty('--accent-primary', resolvedAccent);
    root.setProperty('--accent-secondary', activeLook.palette.accentSecondary);
    root.setProperty('--accent-fg', activeLook.palette.accentFg);
    root.setProperty(
      '--selection-fg',
      getSelectionForeground(
        resolvedAccent,
        activeLook.palette.surfaceTint,
        activeLook.palette.accentFg,
      ),
    );
  }, [activeLook, accentOverride]);

  // Pause auto-advance when tab is backgrounded to avoid drift
  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const handleVisibilityChange = () => {
      setIsTabHidden(document.hidden);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // StrictMode-safe 3000ms auto-advance timer; resets on activeLookIndex change
  useEffect(() => {
    if (!isAutoAdvanceActive) {
      return;
    }

    const timerId = window.setInterval(() => {
      setActiveLookIndex((prev) => (prev + 1) % looks.length);
    }, intervalMs);

    return () => {
      window.clearInterval(timerId);
    };
  }, [isAutoAdvanceActive, looks.length, activeLookIndex, intervalMs]);

  const selectLook = useCallback(
    (index: number) => {
      if (looks.length === 0) {
        return;
      }
      const bounded = ((index % looks.length) + looks.length) % looks.length;
      setActiveLookIndex(bounded);
    },
    [looks.length],
  );

  const togglePause = useCallback(() => {
    setIsManuallyPaused((prev) => !prev);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      looks,
      activeLook,
      activeLookIndex: safeIndex,
      isManuallyPaused,
      isHoverPaused,
      isFocusPaused,
      isTabHidden,
      prefersReducedMotion,
      isAutoAdvanceActive,
      accentOverride,
      selectLook,
      togglePause,
      setHoverPaused: setIsHoverPaused,
      setFocusPaused: setIsFocusPaused,
      setAccentOverride,
    }),
    [
      looks,
      activeLook,
      safeIndex,
      isManuallyPaused,
      isHoverPaused,
      isFocusPaused,
      isTabHidden,
      prefersReducedMotion,
      isAutoAdvanceActive,
      accentOverride,
      selectLook,
      togglePause,
    ],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}

export function useOptionalTheme(): ThemeContextValue | null {
  return useContext(ThemeContext);
}
