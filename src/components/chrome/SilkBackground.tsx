import { useEffect, useRef } from 'react';
import { Mesh, Program, Renderer, Triangle } from 'ogl';
import { useTheme } from '../../context/ThemeContext';

const SILK_VERTEX_SHADER = /* glsl */ `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const SILK_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec3 uColorPrimary;
uniform vec3 uColorSecondary;
uniform float uSpeed;
uniform float uScale;
uniform float uNoiseIntensity;

varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 uv = (vUv - 0.5) * aspect * uScale;
  vec2 mouseOffset = (uMouse - 0.5) * 0.35;

  float t = uTime * uSpeed;
  vec2 p = uv + mouseOffset;

  float waveA = sin(p.x * 2.4 + t + sin(p.y * 1.8 - t * 0.6));
  float waveB = cos(p.y * 2.1 - t * 0.8 + cos(p.x * 1.5 + t * 0.4));
  float fold = 0.5 + 0.5 * sin((waveA + waveB) * 1.35 + noise(p * 1.5 + t * 0.2) * uNoiseIntensity);

  float sheen = smoothstep(0.25, 0.88, fold);
  vec3 color = mix(uColorSecondary, uColorPrimary, sheen);

  float vignette = 1.0 - smoothstep(0.45, 1.35, length(vUv - 0.5) * 1.45);
  gl_FragColor = vec4(color * (0.7 + 0.3 * sheen), 0.85 * vignette);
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

export function SilkBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { activeLook, prefersReducedMotion } = useTheme();

  const initialPrimary = activeLook
    ? hexToRgbNormalized(activeLook.palette.accentPrimary)
    : ([0.88, 0.11, 0.28] as [number, number, number]);
  const initialSecondary = activeLook
    ? hexToRgbNormalized(activeLook.palette.accentSecondary)
    : ([0.98, 0.75, 0.8] as [number, number, number]);

  const targetColorsRef = useRef<{
    primary: [number, number, number];
    secondary: [number, number, number];
  }>({
    primary: initialPrimary,
    secondary: initialSecondary,
  });

  useEffect(() => {
    if (!activeLook) {
      return;
    }
    targetColorsRef.current = {
      primary: hexToRgbNormalized(activeLook.palette.accentPrimary),
      secondary: hexToRgbNormalized(activeLook.palette.accentSecondary),
    };
  }, [activeLook]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') {
      return;
    }

    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;
    const dpr = isFinePointer ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;

    let renderer: Renderer;
    let gl: Renderer['gl'];

    try {
      renderer = new Renderer({
        canvas,
        alpha: true,
        antialias: false,
        powerPreference: 'low-power',
        dpr,
      });
      gl = renderer.gl;
    } catch {
      // Headless / restricted WebGL2 environments fall back cleanly to CSS --surface-tint
      return;
    }

    const geometry = new Triangle(gl);
    const currentPrimary: [number, number, number] = [
      ...targetColorsRef.current.primary,
    ];
    const currentSecondary: [number, number, number] = [
      ...targetColorsRef.current.secondary,
    ];
    const currentMouse: [number, number] = [0.5, 0.5];
    const targetMouse: [number, number] = [0.5, 0.5];

    const program = new Program(gl, {
      vertex: SILK_VERTEX_SHADER,
      fragment: SILK_FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: [window.innerWidth, window.innerHeight] },
        uMouse: { value: currentMouse },
        uColorPrimary: { value: currentPrimary },
        uColorSecondary: { value: currentSecondary },
        uSpeed: { value: 0.28 },
        uScale: { value: 1.45 },
        uNoiseIntensity: { value: 0.75 },
      },
    });

    const mesh = new Mesh(gl, { geometry, program });

    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setSize(width, height);
      program.uniforms.uResolution.value = [width, height];
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    if (prefersReducedMotion) {
      program.uniforms.uTime.value = 0;
      program.uniforms.uColorPrimary.value = [...targetColorsRef.current.primary];
      program.uniforms.uColorSecondary.value = [...targetColorsRef.current.secondary];
      renderer.render({ scene: mesh });

      return () => {
        window.removeEventListener('resize', handleResize);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      };
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (!isFinePointer) {
        return;
      }
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      targetMouse[0] = event.clientX / w;
      targetMouse[1] = 1 - event.clientY / h;
    };

    if (isFinePointer) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }

    let rafId: number | null = null;
    let lastTime = 0;

    const animate = (time: number) => {
      const dt = lastTime === 0 ? 0.016 : Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      // Smooth ~800ms exponential lerp when ThemeContext activeLook switches
      const colorLerp = 1 - Math.exp(-dt * 4.5);
      const targetP = targetColorsRef.current.primary;
      const targetS = targetColorsRef.current.secondary;

      currentPrimary[0] += (targetP[0] - currentPrimary[0]) * colorLerp;
      currentPrimary[1] += (targetP[1] - currentPrimary[1]) * colorLerp;
      currentPrimary[2] += (targetP[2] - currentPrimary[2]) * colorLerp;

      currentSecondary[0] += (targetS[0] - currentSecondary[0]) * colorLerp;
      currentSecondary[1] += (targetS[1] - currentSecondary[1]) * colorLerp;
      currentSecondary[2] += (targetS[2] - currentSecondary[2]) * colorLerp;

      if (isFinePointer) {
        const mouseLerp = 1 - Math.exp(-dt * 3.0);
        currentMouse[0] += (targetMouse[0] - currentMouse[0]) * mouseLerp;
        currentMouse[1] += (targetMouse[1] - currentMouse[1]) * mouseLerp;
      }

      program.uniforms.uColorPrimary.value = [...currentPrimary];
      program.uniforms.uColorSecondary.value = [...currentSecondary];
      program.uniforms.uMouse.value = [...currentMouse];
      program.uniforms.uTime.value = time * 0.001;

      renderer.render({ scene: mesh });

      if (!document.hidden) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        rafId = null;
      }
    };

    const startLoop = () => {
      if (rafId === null && !document.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    startLoop();

    return () => {
      stopLoop();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none opacity-[0.22]"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
