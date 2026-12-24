import { useEffect, useRef } from 'react';

export type PortalPhase = 'typing' | 'hold' | 'reveal' | 'dismiss';

export interface SipraPortalShaderProps {
  phase: PortalPhase;
  /** Typing progress from 0 to 1 */
  progress: number;
  /** Accent hex color blended with gold/rose rim */
  accentColor?: string;
  /** Reveal duration in ms (matches parent timer) */
  revealDurationMs?: number;
  /** Dismiss duration in ms (matches parent timer) */
  dismissDurationMs?: number;
  /** Called if WebGL is unavailable or context is lost so parent can render CSS fallback */
  onFallback?: () => void;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0]! + clean[0]!, 16) / 255;
    const g = parseInt(clean[1]! + clean[1]!, 16) / 255;
    const b = parseInt(clean[2]! + clean[2]!, 16) / 255;
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return [r, g, b];
    }
  } else if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return [r, g, b];
    }
  }
  return [0.882, 0.114, 0.282]; // fallback rose #E11D48
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

const VERT_SRC = `
attribute vec2 p;
varying vec2 vUv;
void main() {
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uRes;
uniform float uHole;
uniform float uVeil;
uniform float uEnergy;
uniform vec3 uAccent;
void main() {
  vec2 p = (vUv - 0.5) * vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  float r = length(p);
  float a = atan(p.y, p.x);

  float wave =
    0.015 * sin(a * 5.0 + uTime * 2.1) +
    0.008 * cos(a * 9.0 - uTime * 3.0) +
    0.005 * sin(a * 13.0 + uTime * 1.4);

  float edge = uHole + wave * (0.4 + 0.6 * uEnergy);
  float veilMask = smoothstep(edge - 0.06, edge + 0.025, r);

  float rimR = exp(-abs(r - (edge + 0.006)) * 40.0);
  float rimG = exp(-abs(r - edge) * 46.0);
  float rimB = exp(-abs(r - (edge - 0.007)) * 40.0);
  float halo = exp(-abs(r - edge) * 9.0) * 0.44;

  vec3 gold = vec3(0.953, 0.898, 0.671);
  vec3 violet = vec3(0.204, 0.216, 0.333);
  vec3 ringCol = mix(uAccent, gold, 0.5 + 0.5 * sin(a * 2.0 + uTime * 1.6));
  ringCol = mix(ringCol, violet, 0.22 * (1.0 - uEnergy));

  vec3 glow = vec3(rimR, rimG, rimB) * ringCol + halo * ringCol;
  float alpha = clamp((rimR + rimG + rimB) * 0.4 + halo * 0.72, 0.0, 1.0) * uEnergy;
  // Slightly tint outside edge during reveal so portal visibly pierces the dim veil
  float edgeShadow = (1.0 - veilMask) * 0.0;
  gl_FragColor = vec4(glow, clamp(alpha + edgeShadow, 0.0, 1.0) * clamp(uVeil, 0.0, 1.0));
}
`;

/**
 * Lightweight single-quad GLSL portal ring shader for the secret "sipra" unlock sequence.
 * Automatically falls back cleanly if WebGL is unavailable or context is lost.
 */
export function SipraPortalShader({
  phase,
  progress,
  accentColor = '#FDA4AF',
  revealDurationMs = 1850,
  dismissDurationMs = 620,
  onFallback,
}: SipraPortalShaderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    phase,
    progress,
    phaseAt: typeof performance !== 'undefined' ? performance.now() : 0,
    accent: hexToRgb(accentColor),
    revealDurationMs,
    dismissDurationMs,
  });
  const onFallbackRef = useRef(onFallback);
  onFallbackRef.current = onFallback;

  useEffect(() => {
    const prev = stateRef.current;
    if (prev.phase !== phase) {
      prev.phaseAt = performance.now();
    }
    prev.phase = phase;
    prev.progress = progress;
    prev.accent = hexToRgb(accentColor);
    prev.revealDurationMs = revealDurationMs;
    prev.dismissDurationMs = dismissDurationMs;
  }, [phase, progress, accentColor, revealDurationMs, dismissDurationMs]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;
    if (/jsdom/i.test(window.navigator?.userAgent ?? '')) {
      onFallbackRef.current?.();
      return undefined;
    }

    let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
    try {
      gl =
        canvas.getContext('webgl2', {
          alpha: true,
          antialias: false,
          depth: false,
          premultipliedAlpha: false,
        }) ||
        canvas.getContext('webgl', {
          alpha: true,
          antialias: false,
          depth: false,
          premultipliedAlpha: false,
        });
    } catch {
      gl = null;
    }

    if (!gl) {
      onFallbackRef.current?.();
      return undefined;
    }

    const vs = gl.createShader(gl.VERTEX_SHADER);
    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    if (!vs || !fs) {
      onFallbackRef.current?.();
      return undefined;
    }

    gl.shaderSource(vs, VERT_SRC);
    gl.compileShader(vs);
    gl.shaderSource(fs, FRAG_SRC);
    gl.compileShader(fs);

    if (
      !gl.getShaderParameter(vs, gl.COMPILE_STATUS) ||
      !gl.getShaderParameter(fs, gl.COMPILE_STATUS)
    ) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onFallbackRef.current?.();
      return undefined;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onFallbackRef.current?.();
      return undefined;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      onFallbackRef.current?.();
      return undefined;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const posLoc = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, 'uTime');
    const uRes = gl.getUniformLocation(program, 'uRes');
    const uHole = gl.getUniformLocation(program, 'uHole');
    const uVeil = gl.getUniformLocation(program, 'uVeil');
    const uEnergy = gl.getUniformLocation(program, 'uEnergy');
    const uAccent = gl.getUniformLocation(program, 'uAccent');

    let alive = true;
    let rafId = 0;

    const resize = () => {
      if (!gl || !alive || gl.isContextLost()) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const onContextLost = (event: Event) => {
      event.preventDefault();
      alive = false;
      window.cancelAnimationFrame(rafId);
      onFallbackRef.current?.();
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const frame = (now: number) => {
      if (!alive || !gl || gl.isContextLost()) return;
      const s = stateRef.current;
      const elapsed = Math.max(0, now - s.phaseAt);

      let hole = 0.08 + s.progress * 0.14;
      let energy = 0.35 + s.progress * 0.45;
      let veil = 1.0;

      if (s.phase === 'hold') {
        hole = 0.22 + Math.sin(elapsed * 0.008) * 0.025;
        energy = 1.0;
        veil = 1.0;
      } else if (s.phase === 'reveal') {
        const p = Math.min(1, elapsed / Math.max(1, s.revealDurationMs));
        hole = 0.22 + easeOutExpo(p) * 1.45;
        energy = 1.0;
        veil = 1 - p * 0.92;
      } else if (s.phase === 'dismiss') {
        const p = Math.min(1, elapsed / Math.max(1, s.dismissDurationMs));
        hole = Math.max(0.02, (0.08 + s.progress * 0.14) * (1 - p));
        energy = Math.max(0, (1 - p) * 0.65);
        veil = Math.max(0, 1 - p);
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(uTime, now * 0.001);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uHole, hole);
      gl.uniform1f(uVeil, veil);
      gl.uniform1f(uEnergy, energy);
      gl.uniform3f(uAccent, s.accent[0], s.accent[1], s.accent[2]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      alive = false;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      if (gl && !gl.isContextLost()) {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="sipra-portal-canvas"
      className="pointer-events-none fixed inset-0 h-full w-full"
    />
  );
}
