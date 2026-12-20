import { useCallback, useEffect, useRef, useState } from 'react';
import type { HeroLook } from '../../data/types';
import {
  layoutGardenFromChars,
  lerpGardenPalette,
  resolveGardenPalette,
  spawnButterfly,
  spawnInteractiveBloom,
  updateAndRenderGarden,
  type GardenPalette,
  type GardenScene,
  type MeasuredCharBox,
} from '../../services/typeGardenEngine';

export interface FloralHeroTextProps {
  text: string;
  activeLook: HeroLook;
  introActive: boolean;
  prefersReducedMotion: boolean;
  className?: string;
  isDecorative?: boolean;
  regrowOnLookChange?: boolean;
  onCelebrateClick?: (event: React.MouseEvent<HTMLDivElement>) => void;
}

export function FloralHeroText({
  text,
  activeLook,
  introActive,
  prefersReducedMotion,
  className = '',
  isDecorative = false,
  regrowOnLookChange = true,
  onCelebrateClick,
}: FloralHeroTextProps) {
  const [isLargeText, setIsLargeText] = useState(true);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const sceneRef = useRef<GardenScene | null>(null);
  const gardenSeedRef = useRef<number>(Math.floor(Math.random() * 1e9) + 1);
  const prevLookIdRef = useRef<string>(activeLook.id);
  const currentPaletteRef = useRef<GardenPalette>(resolveGardenPalette(activeLook));
  const targetPaletteRef = useRef<GardenPalette>(resolveGardenPalette(activeLook));
  const paletteSettledRef = useRef(true);
  const paletteTransitionStartRef = useRef(0);
  const lastSizeRef = useRef<{ width: number; height: number; dpr: number; text: string }>({
    width: 0,
    height: 0,
    dpr: 0,
    text: '',
  });
  const introActiveRef = useRef(introActive);
  const reducedMotionRef = useRef(prefersReducedMotion);
  const isVisibleRef = useRef(true);
  const isDocVisibleRef = useRef(
    typeof document !== 'undefined' ? !document.hidden : true,
  );
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    introActiveRef.current = introActive;
  }, [introActive]);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
  }, [prefersReducedMotion]);

  // Separate palette sync effect so 2s look switches morph colors without resetting stems
  useEffect(() => {
    targetPaletteRef.current = resolveGardenPalette(activeLook);
    paletteSettledRef.current = false;
    paletteTransitionStartRef.current = performance.now();
  }, [activeLook]);

  const measureAndBuildScene = useCallback(
    (force = false, options?: { regrow?: boolean }) => {
    const canvas = canvasRef.current;
    const heading = headingRef.current;
    if (!canvas || !heading) return;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const canvasRect = canvas.getBoundingClientRect();
    if (!canvasRect.width || !canvasRect.height) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const prevSize = lastSizeRef.current;
    if (
      !force &&
      prevSize.width === canvasRect.width &&
      prevSize.height === canvasRect.height &&
      prevSize.dpr === dpr &&
      prevSize.text === text &&
      sceneRef.current !== null
    ) {
      return;
    }
    lastSizeRef.current = {
      width: canvasRect.width,
      height: canvasRect.height,
      dpr,
      text,
    };

    canvas.width = Math.round(canvasRect.width * dpr);
    canvas.height = Math.round(canvasRect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const computed = window.getComputedStyle(heading);
    const fontSize = parseFloat(computed.fontSize) || 88;
    const nextIsLarge = fontSize >= 64;
    setIsLargeText((prev) => (prev === nextIsLarge ? prev : nextIsLarge));
    const fontFamily = computed.fontFamily || '"Big Shoulders Display", sans-serif';

    const nonNewlineLength = text.replace(/\n/g, '').length;
    charRefs.current.length = nonNewlineLength;

    const lines = text.split('\n');
    const boxes: MeasuredCharBox[] = [];
    let flatIdx = 0;
    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
      const line = lines[lineIdx];
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        const span = charRefs.current[flatIdx++];
        if (!span) continue;
        const rect = span.getBoundingClientRect();
        boxes.push({
          ch,
          tx: rect.left - canvasRect.left + rect.width / 2,
          ty: rect.bottom - canvasRect.top - Math.max(0, (rect.height - fontSize * 0.74) * 0.45),
          tw: rect.width,
          fontSize,
          lineIndex: lineIdx,
          lineCount: lines.length,
        });
      }
    }

    const density = window.innerWidth < 768 ? 0.48 : 0.72;
    const prevScene = sceneRef.current;
    const nextScene = layoutGardenFromChars(boxes, {
      width: canvasRect.width,
      height: canvasRect.height,
      density,
      seed: gardenSeedRef.current,
      fontFamily,
    });

    if (prevScene) {
      nextScene.interactiveBlooms = prevScene.interactiveBlooms;
      nextScene.nextInteractiveId = prevScene.nextInteractiveId;
      nextScene.lastFlyTime = prevScene.lastFlyTime;
      nextScene.pointer = prevScene.pointer;
      nextScene.flies = options?.regrow
        ? prevScene.flies.map((f) =>
            f.st === 'sit' || f.st === 'fly'
              ? { ...f, st: 'wander', pid: null, hx: f.x, hy: f.y, t0: performance.now() }
              : f,
          )
        : prevScene.flies;
    }

    // Preserve bloomStartTime across resizes if already blooming (skip on regrow so bloom restarts from 0)
    if (!options?.regrow && prevScene?.bloomStartTime != null && !introActiveRef.current) {
      nextScene.bloomStartTime = prevScene.bloomStartTime;
    }

    sceneRef.current = nextScene;

    if (reducedMotionRef.current) {
      updateAndRenderGarden(ctx, nextScene, {
        now: performance.now(),
        introActive: introActiveRef.current,
        reducedMotion: true,
        palette: targetPaletteRef.current,
      });
    }
  }, [text]);

  // Regenerate seed and regrow garden from 0 whenever the active hero look changes
  useEffect(() => {
    if (prevLookIdRef.current === activeLook.id) return;
    prevLookIdRef.current = activeLook.id;
    if (!regrowOnLookChange) return;
    gardenSeedRef.current = Math.floor(Math.random() * 1e9) + 1;
    measureAndBuildScene(true, { regrow: true });
  }, [activeLook.id, regrowOnLookChange, measureAndBuildScene]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    let disposed = false;

    const initLayout = async () => {
      try {
        if (document.fonts) {
          await document.fonts.load('900 100px "Big Shoulders Display"');
          await document.fonts.ready;
        }
      } catch {
        // Fallback to current font metrics if FontFaceSet rejects
      }
      if (!disposed) {
        measureAndBuildScene(true);
      }
    };

    void initLayout();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && wrapperRef.current) {
      ro = new ResizeObserver(() => {
        measureAndBuildScene();
      });
      ro.observe(wrapperRef.current);
    }

    return () => {
      disposed = true;
      ro?.disconnect();
    };
  }, [measureAndBuildScene]);

  // Animation loop with IntersectionObserver + visibilitychange pause
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    if (prefersReducedMotion) {
      if (sceneRef.current) {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        updateAndRenderGarden(ctx, sceneRef.current, {
          now: performance.now(),
          introActive,
          reducedMotion: true,
          palette: targetPaletteRef.current,
        });
      }
      return;
    }

    let lastTick = performance.now();

    const tick = (now: number) => {
      rafRef.current = null;
      if (!isVisibleRef.current || !isDocVisibleRef.current) return;

      if (now - lastTick < 32) {
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(48, Math.max(0, now - lastTick));
      lastTick = now;

      if (!paletteSettledRef.current) {
        const lerpFactor = Math.min(1, dt * 0.008);
        if (lerpFactor >= 1 || now - paletteTransitionStartRef.current > 750) {
          currentPaletteRef.current = targetPaletteRef.current;
          paletteSettledRef.current = true;
        } else {
          const nextPalette = lerpGardenPalette(
            currentPaletteRef.current,
            targetPaletteRef.current,
            lerpFactor,
          );
          currentPaletteRef.current = nextPalette;
          if (nextPalette === targetPaletteRef.current) {
            paletteSettledRef.current = true;
          }
        }
      }

      if (sceneRef.current) {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        updateAndRenderGarden(ctx, sceneRef.current, {
          now,
          introActive: introActiveRef.current,
          reducedMotion: false,
          palette: currentPaletteRef.current,
          paletteSettled: paletteSettledRef.current,
        });
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafRef.current === null && isVisibleRef.current && isDocVisibleRef.current) {
        lastTick = performance.now();
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && wrapperRef.current) {
      io = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          isVisibleRef.current = visible;
          if (visible) startLoop();
          else stopLoop();
        },
        { threshold: 0.01 },
      );
      io.observe(wrapperRef.current);
    }

    const handleVisibilityChange = () => {
      isDocVisibleRef.current = !document.hidden;
      if (isDocVisibleRef.current) startLoop();
      else stopLoop();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      io?.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [prefersReducedMotion, introActive]);

  // Re-render static garden immediately when look changes under reduced motion
  useEffect(() => {
    if (!prefersReducedMotion || !sceneRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateAndRenderGarden(ctx, sceneRef.current, {
      now: performance.now(),
      introActive: introActiveRef.current,
      reducedMotion: true,
      palette: targetPaletteRef.current,
    });
  }, [activeLook, prefersReducedMotion]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || prefersReducedMotion) return;
    const canvas = canvasRef.current;
    const scene = sceneRef.current;
    if (!canvas || !scene) return;
    const rect = canvas.getBoundingClientRect();
    scene.pointer.x = e.clientX - rect.left;
    scene.pointer.y = e.clientY - rect.top;
  };

  const handlePointerLeave = () => {
    if (sceneRef.current) {
      sceneRef.current.pointer.x = null;
      sceneRef.current.pointer.y = null;
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' && sceneRef.current) {
      sceneRef.current.pointer.x = null;
      sceneRef.current.pointer.y = null;
    }
  };

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const canvas = canvasRef.current;
    const scene = sceneRef.current;
    if (canvas && scene && !prefersReducedMotion) {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const now = performance.now();
      spawnInteractiveBloom(scene, x, y, now);
      spawnButterfly(scene, x, y, now);
    }
    onCelebrateClick?.(e);
  };

  return (
    <div
      ref={wrapperRef}
      className={`relative isolate z-10 overflow-visible${isDecorative ? ' pointer-events-none' : ''}`}
      onPointerMove={isDecorative ? undefined : handlePointerMove}
      onPointerLeave={isDecorative ? undefined : handlePointerLeave}
      onPointerUp={isDecorative ? undefined : handlePointerUp}
      onClick={isDecorative ? undefined : handleClick}
    >
      <canvas
        ref={canvasRef}
        data-testid={isDecorative ? 'floral-hero-canvas-transition' : 'floral-hero-canvas'}
        aria-hidden="true"
        className={`pointer-events-none absolute -top-28 -inset-x-6 md:-inset-x-10 -bottom-14 ${isLargeText ? 'z-10' : 'z-0'} h-[calc(100%+10.5rem)] w-[calc(100%+3rem)] md:w-[calc(100%+5rem)]`}
      />
      <h1
        ref={headingRef}
        aria-hidden={isDecorative ? 'true' : undefined}
        role={isDecorative ? 'none' : undefined}
        aria-label={isDecorative ? undefined : text.replace(/\n/g, ' ')}
        className={`relative w-full min-w-0 max-w-full ${isLargeText ? 'z-0' : 'z-10'} ${className} text-[#ffffff] [text-shadow:0_2px_12px_rgba(0,0,0,0.45)]`}
      >
        <span aria-hidden="true">
          {(() => {
            let flatIdx = 0;
            return text.split('\n').map((line, lineIdx) => (
              <span key={lineIdx} className="block whitespace-normal sm:whitespace-nowrap">
                {line.split('').map((ch) => {
                  const charIdx = flatIdx++;
                  return (
                    <span
                      key={`${charIdx}-${ch}`}
                      ref={(el) => {
                        charRefs.current[charIdx] = el;
                      }}
                      className="inline-block whitespace-pre"
                    >
                      {ch}
                    </span>
                  );
                })}
              </span>
            ));
          })()}
        </span>
      </h1>
    </div>
  );
}
