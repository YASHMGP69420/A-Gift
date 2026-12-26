import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTheme } from '../../context/ThemeContext';
import {
  scheduleFrame,
  subscribeFrame,
  subscribePointerMove,
  subscribeScroll,
} from '../../services/frameHub';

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

const SILK_VERTEX_SHADER = `
attribute vec2 aPosition;
varying vec2 vUv;

void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

// Authentic React Bits Silk diagonal couture fold + specular sheen shader
const SILK_FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec3 uColorBg;
uniform vec3 uColorPrimary;
uniform vec3 uColorSecondary;
uniform float uSpeed;
uniform float uScale;
uniform float uNoiseIntensity;
uniform float uBlur;

const float e = 2.71828182845904523536;

float noise(vec2 texCoord) {
  float G = e;
  vec2 r = (G * sin(G * texCoord));
  return fract(r.x * r.y * (1.0 + texCoord.x));
}

vec2 rotateUvs(vec2 uv, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  mat2 rot = mat2(c, -s, s, c);
  return rot * uv;
}

void main() {
  float rnd = noise(gl_FragCoord.xy);
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 centeredUv = (vUv - 0.5) * vec2(aspect, 1.0);

  // Subtle pointer-reactive ripple on desktop (attenuated as silk blurs out of focus)
  float mouseDist = length(vUv - uMouse);
  float ripple = exp(-mouseDist * 4.5) * 0.08 * (1.0 - uBlur * 0.75) * sin(mouseDist * 18.0 - uTime * 2.2);

  vec2 uv = rotateUvs(centeredUv * mix(uScale, uScale * 0.68, uBlur), 0.42 + ripple);
  vec2 tex = uv;
  float tOffset = uSpeed * uTime;

  tex.y += 0.035 * (1.0 - uBlur * 0.65) * sin(7.5 * tex.x - tOffset);

  float highFreq = sin(18.0 * (tex.x + tex.y - 0.1 * tOffset)) * (1.0 - uBlur * 0.92);
  float pattern = 0.58 + 0.42 * sin(
    4.6 * (tex.x + tex.y + cos(3.0 * tex.x + 4.8 * tex.y) + 0.02 * tOffset) +
    highFreq
  );

  // Rich dark couture folds so look accent colors stay vivid even while blurred
  float fold = smoothstep(0.08 - uBlur * 0.14, 0.94 + uBlur * 0.14, pattern);
  float rim = mix(pow(fold, 1.8), fold * 0.72, uBlur);

  vec3 deepBg = uColorBg * 0.35;
  vec3 base = mix(deepBg, uColorPrimary * 0.68, fold);
  vec3 col = mix(base, uColorSecondary * 0.85, rim * 0.34);
  col -= (rnd / 42.0) * uNoiseIntensity;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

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

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function SilkBackground({ isBirthdayMode = false }: SilkBackgroundProps = {}) {
  const silkLayerRef = useRef<HTMLDivElement | null>(null);
  const scrimLayerRef = useRef<HTMLDivElement | null>(null);
  const collageLayerRef = useRef<HTMLDivElement | null>(null);
  const { activeLook, accentOverride, prefersReducedMotion } = useTheme();
  const [webglReady, setWebglReady] = useState(true);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(max-width: 767px)').matches;
  });
  const targetBlurRef = useRef(0);
  const lastFactorRef = useRef(-1);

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

  const syncScrollOverlays = () => {
    if (typeof window === 'undefined') {
      return;
    }
    const threshold = Math.max(window.innerHeight * 0.65, 320);
    const factor = Math.min(Math.max(window.scrollY / threshold, 0), 1);
    targetBlurRef.current = factor;
    if (collageLayerRef.current) {
      const vh = Math.max(window.innerHeight, 1);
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
    if (silkLayerRef.current) {
      silkLayerRef.current.style.opacity = (0.44 + factor * 0.14).toFixed(3);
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

  const initialBg = activeLook
    ? hexToRgbNormalized(activeLook.palette.surfaceTint)
    : ([0.05, 0.02, 0.03] as [number, number, number]);
  const initialPrimary = activeLook
    ? hexToRgbNormalized(activeLook.palette.accentPrimary)
    : ([0.88, 0.11, 0.28] as [number, number, number]);
  const initialSecondary = activeLook
    ? hexToRgbNormalized(activeLook.palette.accentSecondary)
    : ([0.98, 0.64, 0.69] as [number, number, number]);

  const targetColorsRef = useRef<{
    bg: [number, number, number];
    primary: [number, number, number];
    secondary: [number, number, number];
  }>({
    bg: initialBg,
    primary: initialPrimary,
    secondary: initialSecondary,
  });

  useEffect(() => {
    if (!activeLook) return;
    targetColorsRef.current = {
      bg: hexToRgbNormalized(activeLook.palette.surfaceTint),
      primary: hexToRgbNormalized(accentOverride ?? activeLook.palette.accentPrimary),
      secondary: hexToRgbNormalized(activeLook.palette.accentSecondary),
    };
  }, [activeLook, accentOverride]);

  useEffect(() => {
    if (isMobileViewport) {
      setWebglReady(false);
      return undefined;
    }
    const host = silkLayerRef.current;
    if (!host || typeof window === 'undefined') {
      return undefined;
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'block h-full w-full';
    host.prepend(canvas);

    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
    const dpr = isFinePointer ? 0.35 : 0.25;

    let gl: WebGLRenderingContext | null = null;
    try {
      gl =
        (canvas.getContext('webgl2', {
          alpha: true,
          antialias: false,
          powerPreference: 'low-power',
        }) as WebGLRenderingContext | null) ||
        (canvas.getContext('webgl', {
          alpha: true,
          antialias: false,
          powerPreference: 'low-power',
        }) as WebGLRenderingContext | null);
    } catch {
      gl = null;
    }

    if (!gl) {
      setWebglReady(false);
      return () => {
        canvas.remove();
      };
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, SILK_VERTEX_SHADER);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, SILK_FRAGMENT_SHADER);
    if (!vert || !frag) {
      if (vert) gl.deleteShader(vert);
      if (frag) gl.deleteShader(frag);
      setWebglReady(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setWebglReady(false);
      return;
    }

    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
      setWebglReady(false);
      return;
    }

    setWebglReady(true);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );

    const aPosLoc = gl.getAttribLocation(program, 'aPosition');
    const uTimeLoc = gl.getUniformLocation(program, 'uTime');
    const uResLoc = gl.getUniformLocation(program, 'uResolution');
    const uMouseLoc = gl.getUniformLocation(program, 'uMouse');
    const uBgLoc = gl.getUniformLocation(program, 'uColorBg');
    const uPrimaryLoc = gl.getUniformLocation(program, 'uColorPrimary');
    const uSecondaryLoc = gl.getUniformLocation(program, 'uColorSecondary');
    const uSpeedLoc = gl.getUniformLocation(program, 'uSpeed');
    const uScaleLoc = gl.getUniformLocation(program, 'uScale');
    const uNoiseLoc = gl.getUniformLocation(program, 'uNoiseIntensity');
    const uBlurLoc = gl.getUniformLocation(program, 'uBlur');

    const currentBg: [number, number, number] = [...targetColorsRef.current.bg];
    const currentPrimary: [number, number, number] = [
      ...targetColorsRef.current.primary,
    ];
    const currentSecondary: [number, number, number] = [
      ...targetColorsRef.current.secondary,
    ];
    const currentMouse: [number, number] = [0.5, 0.5];
    const targetMouse: [number, number] = [0.5, 0.5];
    let currentBlur = prefersReducedMotion ? 0.6 : Math.max(0.28, targetBlurRef.current);

    const handleResize = () => {
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      gl?.viewport(0, 0, width, height);
    };

    handleResize();
    let contextLost = false;
    let unsubFrame: (() => void) | null = null;
    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      unsubFrame?.();
      unsubFrame = null;
      setWebglReady(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    window.addEventListener('resize', handleResize);

    const drawFrame = (timeSec: number) => {
      if (!gl || contextLost || gl.isContextLost()) return;
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      if (aPosLoc >= 0) {
        gl.enableVertexAttribArray(aPosLoc);
        gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);
      }

      gl.uniform1f(uTimeLoc, timeSec);
      gl.uniform2f(uResLoc, canvas.width, canvas.height);
      gl.uniform2f(uMouseLoc, currentMouse[0], currentMouse[1]);
      gl.uniform3f(uBgLoc, currentBg[0], currentBg[1], currentBg[2]);
      gl.uniform3f(uPrimaryLoc, currentPrimary[0], currentPrimary[1], currentPrimary[2]);
      gl.uniform3f(
        uSecondaryLoc,
        currentSecondary[0],
        currentSecondary[1],
        currentSecondary[2],
      );
      gl.uniform1f(uSpeedLoc, 0.55);
      gl.uniform1f(uScaleLoc, 1.35);
      gl.uniform1f(uNoiseLoc, 0.85);
      gl.uniform1f(uBlurLoc, currentBlur);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    if (prefersReducedMotion) {
      drawFrame(0);
      return () => {
        canvas.removeEventListener('webglcontextlost', onContextLost);
        window.removeEventListener('resize', handleResize);
        if (gl && !gl.isContextLost()) {
          gl.deleteBuffer(buffer);
          gl.deleteProgram(program);
          gl.deleteShader(vert);
          gl.deleteShader(frag);
          gl.getExtension?.('WEBGL_lose_context')?.loseContext();
        }
        canvas.remove();
      };
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (!isFinePointer) return;
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      targetMouse[0] = event.clientX / w;
      targetMouse[1] = 1 - event.clientY / h;
    };

    const unsubPointerMove = isFinePointer
      ? subscribePointerMove(handlePointerMove)
      : null;

    let lastTime = 0;

    const animate = (time: number) => {
      if (contextLost || document.documentElement.getAttribute('data-lookbook-active') === 'true') {
        lastTime = 0;
        return;
      }
      if (lastTime !== 0 && time - lastTime < 14) {
        return;
      }
      const dt = lastTime === 0 ? 0.016 : Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      const colorLerp = 1 - Math.exp(-dt * 4.5);
      const targetBg = targetColorsRef.current.bg;
      const targetP = targetColorsRef.current.primary;
      const targetS = targetColorsRef.current.secondary;

      for (let i = 0; i < 3; i += 1) {
        currentBg[i] += (targetBg[i] - currentBg[i]) * colorLerp;
        currentPrimary[i] += (targetP[i] - currentPrimary[i]) * colorLerp;
        currentSecondary[i] += (targetS[i] - currentSecondary[i]) * colorLerp;
      }

      if (isFinePointer) {
        const mouseLerp = 1 - Math.exp(-dt * 3.0);
        currentMouse[0] += (targetMouse[0] - currentMouse[0]) * mouseLerp;
        currentMouse[1] += (targetMouse[1] - currentMouse[1]) * mouseLerp;
      }

      const blurLerp = 1 - Math.exp(-dt * 8.0);
      currentBlur += (Math.max(0.28, targetBlurRef.current) - currentBlur) * blurLerp;

      drawFrame(time * 0.001);
    };

    unsubFrame = subscribeFrame(animate);

    return () => {
      unsubFrame?.();
      unsubFrame = null;
      canvas.removeEventListener('webglcontextlost', onContextLost);
      window.removeEventListener('resize', handleResize);
      unsubPointerMove?.();
      if (gl && !gl.isContextLost()) {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vert);
        gl.deleteShader(frag);
        gl.getExtension?.('WEBGL_lose_context')?.loseContext();
      }
      canvas.remove();
    };
  }, [prefersReducedMotion, isMobileViewport]);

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
          ...(webglReady && !isMobileViewport
            ? undefined
            : {
                background:
                  'radial-gradient(ellipse 80% 60% at 25% 20%, color-mix(in srgb, var(--accent-primary) 38%, transparent), transparent 65%), radial-gradient(ellipse 70% 55% at 75% 75%, color-mix(in srgb, var(--accent-secondary) 26%, transparent), transparent 70%), #050408',
              }),
        }}
      >
      </div>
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
            {BIRTHDAY_COLLAGE_ROWS.map((row) => {
              return (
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
              );
            })}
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
