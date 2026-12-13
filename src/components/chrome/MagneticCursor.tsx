import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Search } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const HOVER_FINE_QUERY = '(hover: hover) and (pointer: fine)';
const CLICKABLE_SELECTOR = 'a, button, [role="button"]';

function matchesHoverFine(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(HOVER_FINE_QUERY).matches;
}

function getVisibleTextWithoutAriaHidden(root: Element): string {
  const parts: string[] = [];

  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.textContent?.trim();
      if (value) parts.push(value);
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as Element;
      if (el.getAttribute('aria-hidden') === 'true') {
        return;
      }
      for (const child of Array.from(el.childNodes)) {
        walk(child);
      }
    }
  };

  walk(root);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

type CursorVariant = 'default' | 'lens';

function resolveCursorTarget(rawTarget: Element | null): {
  label: string;
  interactive: boolean;
  variant: CursorVariant;
} {
  if (!rawTarget) {
    return { label: '', interactive: false, variant: 'default' };
  }

  const clickable = rawTarget.closest?.(CLICKABLE_SELECTOR) ?? null;
  const cursorLabelEl = rawTarget.closest?.('[data-cursor-label]') ?? null;
  const cursorEl = rawTarget.closest?.('[data-cursor]') ?? null;
  const variantEl = rawTarget.closest?.('[data-cursor-variant]') ?? null;

  const variant: CursorVariant =
    clickable?.getAttribute('data-cursor-variant') === 'lens' ||
    variantEl?.getAttribute('data-cursor-variant') === 'lens'
      ? 'lens'
      : 'default';

  // 1. Explicit data-cursor-label / data-cursor on the clickable itself (or ancestor) wins
  const explicitLabel =
    clickable?.getAttribute('data-cursor-label')?.trim() ||
    cursorLabelEl?.getAttribute('data-cursor-label')?.trim() ||
    clickable?.getAttribute('data-cursor')?.trim() ||
    cursorEl?.getAttribute('data-cursor')?.trim() ||
    '';

  if (explicitLabel) {
    return { label: explicitLabel, interactive: true, variant };
  }

  // 2. Otherwise derive a clean visible label from the clickable element
  if (clickable) {
    const visibleText = getVisibleTextWithoutAriaHidden(clickable);
    if (visibleText) {
      return { label: visibleText, interactive: true, variant };
    }
    const aria = clickable.getAttribute('aria-label')?.trim();
    if (aria) {
      return { label: aria, interactive: true, variant };
    }
    return { label: 'OPEN', interactive: true, variant };
  }

  return { label: '', interactive: false, variant };
}

export function MagneticCursor() {
  const { prefersReducedMotion } = useTheme();
  const [isHoverFine, setIsHoverFine] = useState<boolean>(matchesHoverFine);
  const [cursorLabel, setCursorLabel] = useState<string>('');
  const [cursorVariant, setCursorVariant] = useState<CursorVariant>('default');
  const [isInteractive, setIsInteractive] = useState<boolean>(false);
  const [isPressed, setIsPressed] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const hasLabelRef = useRef<boolean>(false);
  const isPressedRef = useRef<boolean>(false);

  hasLabelRef.current = cursorLabel.length > 0;
  isPressedRef.current = isPressed;

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mql = window.matchMedia(HOVER_FINE_QUERY);
    setIsHoverFine(mql.matches);

    const handleChange = (event: MediaQueryListEvent) => {
      setIsHoverFine(event.matches);
    };

    mql.addEventListener?.('change', handleChange);
    return () => {
      mql.removeEventListener?.('change', handleChange);
    };
  }, []);

  const isEnabled = isHoverFine && !prefersReducedMotion;

  useEffect(() => {
    if (!isEnabled || typeof document === 'undefined') {
      return;
    }

    const root = document.documentElement;
    root.classList.add('has-custom-cursor');

    const dotEl = dotRef.current;
    const ringEl = ringRef.current;
    const containerEl = containerRef.current;

    const dotXTo = dotEl
      ? gsap.quickTo(dotEl, 'x', { duration: 0.12, ease: 'power3.out' })
      : null;
    const dotYTo = dotEl
      ? gsap.quickTo(dotEl, 'y', { duration: 0.12, ease: 'power3.out' })
      : null;
    const ringXTo = ringEl
      ? gsap.quickTo(ringEl, 'x', { duration: 0.32, ease: 'power3.out' })
      : null;
    const ringYTo = ringEl
      ? gsap.quickTo(ringEl, 'y', { duration: 0.32, ease: 'power3.out' })
      : null;
    const ringScaleXTo = ringEl
      ? gsap.quickTo(ringEl, 'scaleX', { duration: 0.2, ease: 'power2.out' })
      : null;
    const ringScaleYTo = ringEl
      ? gsap.quickTo(ringEl, 'scaleY', { duration: 0.2, ease: 'power2.out' })
      : null;
    const ringRotateTo = ringEl
      ? gsap.quickTo(ringEl, 'rotation', { duration: 0.2, ease: 'power2.out' })
      : null;

    let lastX: number | null = null;
    let lastY: number | null = null;
    let restTimerId: number | null = null;
    let lastLabel = '';
    let lastInteractive = false;
    let lastVariant: CursorVariant = 'default';

    const resetRingShape = (pressed = isPressedRef.current) => {
      const targetScale = pressed ? 0.85 : 1;
      ringScaleXTo?.(targetScale);
      ringScaleYTo?.(targetScale);
      ringRotateTo?.(0);
    };

    const syncFromElement = (el: Element | null) => {
      const next = resolveCursorTarget(el);
      if (next.label !== lastLabel) {
        lastLabel = next.label;
        setCursorLabel(next.label);
      }
      if (next.interactive !== lastInteractive) {
        lastInteractive = next.interactive;
        setIsInteractive(next.interactive);
      }
      if (next.variant !== lastVariant) {
        lastVariant = next.variant;
        setCursorVariant(next.variant);
      }
      if (next.label || next.variant === 'lens') {
        resetRingShape();
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (containerEl && containerEl.style.opacity !== '1') {
        containerEl.style.opacity = '1';
      }
      dotXTo?.(event.clientX);
      dotYTo?.(event.clientY);
      ringXTo?.(event.clientX);
      ringYTo?.(event.clientY);

      syncFromElement(event.target as Element | null);

      if (lastX !== null && lastY !== null && !hasLabelRef.current && !isPressedRef.current) {
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        const dist = Math.hypot(dx, dy);

        if (dist > 2) {
          const stretch = Math.min(dist / 55, 0.16);
          const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
          ringScaleXTo?.(1 + stretch);
          ringScaleYTo?.(1 - stretch * 0.75);
          ringRotateTo?.(angleDeg);

          if (restTimerId !== null) {
            window.clearTimeout(restTimerId);
          }
          restTimerId = window.setTimeout(() => {
            resetRingShape();
            restTimerId = null;
          }, 80);
        }
      }

      lastX = event.clientX;
      lastY = event.clientY;
    };

    const handlePointerOver = (event: PointerEvent) => {
      syncFromElement(event.target as Element | null);
    };

    const handlePointerOut = (event: PointerEvent) => {
      syncFromElement(event.relatedTarget as Element | null);
    };

    const handlePointerDown = () => {
      setIsPressed(true);
      isPressedRef.current = true;
      resetRingShape(true);
    };

    const handlePointerUp = () => {
      setIsPressed(false);
      isPressedRef.current = false;
      resetRingShape(false);
    };

    const handleMouseLeave = () => {
      if (containerEl) {
        containerEl.style.opacity = '0';
      }
      setCursorLabel('');
      setCursorVariant('default');
      setIsInteractive(false);
      setIsPressed(false);
      isPressedRef.current = false;
      resetRingShape(false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointerup', handlePointerUp);
    document.addEventListener('pointerover', handlePointerOver);
    document.addEventListener('pointerout', handlePointerOut);
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      root.classList.remove('has-custom-cursor');
      if (restTimerId !== null) {
        window.clearTimeout(restTimerId);
      }
      if (dotEl) gsap.killTweensOf(dotEl);
      if (ringEl) gsap.killTweensOf(ringEl);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('pointerout', handlePointerOut);
      document.removeEventListener('mouseleave', handleMouseLeave);
      setCursorLabel('');
      setCursorVariant('default');
      setIsInteractive(false);
      setIsPressed(false);
    };
  }, [isEnabled]);

  if (!isEnabled) {
    return null;
  }

  const hasLabel = cursorLabel.length > 0;
  const isLens = cursorVariant === 'lens';
  const cursorState = isLens
    ? 'lens'
    : hasLabel
      ? 'labeled'
      : isInteractive
        ? 'interactive'
        : 'idle';

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      data-testid="magnetic-cursor"
      data-state={cursorState}
      data-variant={cursorVariant}
      data-pressed={isPressed ? 'true' : 'false'}
      style={{ opacity: 0 }}
      className="pointer-events-none fixed top-0 left-0 z-50 transition-opacity duration-150"
    >
      <div
        ref={dotRef}
        data-testid="magnetic-cursor-dot"
        className={`fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent will-change-transform transition-[width,height,opacity] duration-150 ${
          hasLabel || isLens ? 'h-2 w-2 opacity-0' : 'h-2.5 w-2.5 opacity-100'
        }`}
      />
      <div
        ref={ringRef}
        data-testid="magnetic-cursor-ring"
        className={`fixed top-0 left-0 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden border will-change-transform transition-[width,height,padding,background-color,border-color,box-shadow] duration-200 ease-out ${
          isLens
            ? 'h-[116px] w-[116px] rounded-full border-[rgba(255,255,255,0.22)] bg-[rgba(255,255,255,0.14)] backdrop-blur-[12px] backdrop-saturate-150 shadow-[inset_0_1px_1px_rgba(255,255,255,0.48),inset_0_-10px_22px_rgba(255,255,255,0.08),0_16px_40px_rgba(0,0,0,0.45)]'
            : hasLabel
              ? 'h-11 w-auto min-w-[96px] rounded-[500px] border-[#4d4d4d] bg-black/85 px-5'
              : isInteractive
                ? 'h-[76px] w-[76px] rounded-full border-accent/65 bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent-primary)_26%,transparent),rgba(0,0,0,0.2))]'
                : 'h-14 w-14 rounded-full border-white/25 bg-[radial-gradient(closest-side,rgba(255,255,255,0.12),rgba(0,0,0,0.08))]'
        }`}
      >
        {isLens ? (
          <>
            {/* Optical Liquid Glass specular rim arc */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[3px] rounded-full bg-gradient-to-br from-white/30 via-white/5 to-transparent opacity-80"
            />
            <span className="relative z-10 inline-flex max-w-[96px] items-center gap-1.5 rounded-[500px] border border-white/25 bg-black/65 px-2.5 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ffffff] shadow-sm">
              <Search className="h-2.5 w-2.5 shrink-0 text-accent-soft" aria-hidden="true" />
              <span className="truncate">{cursorLabel || 'INSPECT'}</span>
            </span>
          </>
        ) : hasLabel ? (
          <span className="max-w-[240px] truncate whitespace-nowrap font-label text-[11px] font-normal uppercase tracking-[0.18em] text-[#ffffff]">
            {cursorLabel}
          </span>
        ) : null}
      </div>
    </div>
  );
}
