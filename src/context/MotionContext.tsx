import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';
import { ReactLenis, type LenisRef } from 'lenis/react';
import { useTheme } from './ThemeContext';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config?.({ ignoreMobileResize: true });

export interface MotionContextValue {
  lenis: Lenis | null;
  isSmoothScrollEnabled: boolean;
  stopScroll: () => void;
  startScroll: () => void;
}

const MotionContext = createContext<MotionContextValue | null>(null);

export interface MotionProviderProps {
  children: ReactNode;
}

export function MotionProvider({ children }: MotionProviderProps) {
  const { prefersReducedMotion } = useTheme();
  const lenisRef = useRef<LenisRef | null>(null);
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);

  const [isFinePointer, setIsFinePointer] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return false;
    }
    return (
      window.matchMedia('(pointer: fine)').matches ||
      window.matchMedia('(any-pointer: fine)').matches
    );
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) {
      return;
    }

    const mqlPrimary = window.matchMedia('(pointer: fine)');
    const mqlAny = window.matchMedia('(any-pointer: fine)');
    const syncPointer = () => {
      setIsFinePointer(mqlPrimary.matches || mqlAny.matches);
    };
    syncPointer();

    mqlPrimary.addEventListener?.('change', syncPointer);
    mqlAny.addEventListener?.('change', syncPointer);
    return () => {
      mqlPrimary.removeEventListener?.('change', syncPointer);
      mqlAny.removeEventListener?.('change', syncPointer);
    };
  }, []);

  const isSmoothScrollEnabled = isFinePointer && !prefersReducedMotion;

  useEffect(() => {
    if (!isSmoothScrollEnabled) {
      setLenisInstance(null);
      return;
    }

    let attachedLenis: Lenis | null = null;

    const attachLenis = (lenis: Lenis) => {
      if (attachedLenis === lenis) {
        return;
      }
      attachedLenis?.off('scroll', ScrollTrigger.update);
      attachedLenis = lenis;
      setLenisInstance(lenis);
      lenis.on('scroll', ScrollTrigger.update);
    };

    const initialLenis = lenisRef.current?.lenis;
    if (initialLenis) {
      attachLenis(initialLenis);
    }

    const update = (time: number) => {
      const lenis = lenisRef.current?.lenis;
      if (!lenis) {
        return;
      }
      attachLenis(lenis);
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      attachedLenis?.off('scroll', ScrollTrigger.update);
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33);
      setLenisInstance(null);
    };
  }, [isSmoothScrollEnabled]);

  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts?.ready) {
      return;
    }

    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const stopScroll = useCallback(() => {
    lenisRef.current?.lenis?.stop();
  }, []);

  const startScroll = useCallback(() => {
    lenisRef.current?.lenis?.start();
  }, []);

  const value = useMemo<MotionContextValue>(
    () => ({
      lenis: lenisInstance,
      isSmoothScrollEnabled,
      stopScroll,
      startScroll,
    }),
    [lenisInstance, isSmoothScrollEnabled, stopScroll, startScroll],
  );

  return (
    <MotionContext.Provider value={value}>
      {isSmoothScrollEnabled ? (
        <ReactLenis
          ref={lenisRef}
          root
          options={{
            autoRaf: false,
            lerp: 0.085,
            wheelMultiplier: 1,
            smoothWheel: true,
          }}
        >
          {children}
        </ReactLenis>
      ) : (
        children
      )}
    </MotionContext.Provider>
  );
}

export function useMotion(): MotionContextValue {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    throw new Error('useMotion must be used within a MotionProvider');
  }
  return ctx;
}

export function useOptionalMotion(): MotionContextValue | null {
  return useContext(MotionContext);
}
