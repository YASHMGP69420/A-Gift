import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import './LiquidDrag.css';

export interface LiquidDragSlide {
  id: string;
  src: string;
  alt: string;
  objectPosition?: string;
  rightAnchored?: boolean;
}

export interface LiquidDragTransitionFrame {
  slideA: number;
  slideB: number;
  progress: number;
  velocity: number;
  pointerY: number;
  active: boolean;
}

export interface LiquidDragProps {
  slides: readonly LiquidDragSlide[];
  activeIndex: number;
  onIndexChange?: (index: number) => void;
  onImageError?: (slideId: string) => void;
  onTransitionFrame?: (frame: LiquidDragTransitionFrame) => void;
  dragTargetRef?: RefObject<HTMLElement | null>;
  showArrows?: boolean;
  prefersReducedMotion?: boolean;
  introColorized?: boolean;
  duration?: number;
  dragSensitivity?: number;
  distortion?: number;
  dispersion?: number;
  shine?: number;
  className?: string;
}

interface SlideTextureRecord {
  src: string;
  texture: WebGLTexture | null;
  aspect: number;
  objPos: [number, number];
  rightAnchored: boolean;
  loaded: boolean;
}

const VERTEX_SHADER_SRC = `#version 300 es
in vec2 aPos;
out vec2 uv;
void main() {
  uv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Adapted from React Bits <LiquidDrag /> GLSL ES 3.00 fragment shader:
// preserves exact liquid-edge lens refraction, chromatic dispersion, and
// specular gleam while sampling full-bleed object-cover portrait textures.
const FRAGMENT_SHADER_SRC = `#version 300 es
precision highp float;

in vec2 uv;
out vec4 fragColor;

uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uAspectA;
uniform float uAspectB;
uniform vec2 uPosA;
uniform vec2 uPosB;
uniform float uRightAnchoredA;
uniform float uRightAnchoredB;
uniform float uCanvasAspect;
uniform float progress;
uniform float velocity;
uniform float pointerY;
uniform vec3 effects;

float bell(float x) {
  return exp(-x * x);
}

vec2 coverUV(vec2 p, float canvasAspect, float imgAspect, vec2 objPos) {
  vec2 scale = vec2(
    min(canvasAspect / max(imgAspect, 0.0001), 1.0),
    min(imgAspect / max(canvasAspect, 0.0001), 1.0)
  );
  vec2 offset = objPos * (1.0 - scale);
  return clamp(offset + p * scale, 0.001, 0.999);
}

vec4 sampleRaw(
  sampler2D tex,
  vec2 p,
  float imgAspect,
  vec2 objPos,
  float rightAnchored
) {
  if (rightAnchored > 0.5 && uCanvasAspect > 1.0) {
    float panelWidth = 0.54;
    float panelStart = 1.0 - panelWidth;
    if (p.x < panelStart) {
      return vec4(0.0);
    }
    float localX = (p.x - panelStart) / panelWidth;
    vec2 localUv = vec2(localX, p.y);
    float panelAspect = uCanvasAspect * panelWidth;
    vec2 sampledUv = coverUV(localUv, panelAspect, imgAspect, objPos);
    vec4 col = texture(tex, sampledUv);
    float edgeMask = smoothstep(0.0, 0.28, localX);
    return vec4(col.rgb * edgeMask, col.a * edgeMask);
  }
  vec2 sampledUv = coverUV(p, uCanvasAspect, imgAspect, objPos);
  return texture(tex, sampledUv);
}

vec4 sampleSlide(
  sampler2D tex,
  vec2 p,
  float imgAspect,
  vec2 objPos,
  float rightAnchored,
  float split
) {
  vec4 c = sampleRaw(tex, p, imgAspect, objPos, rightAnchored);
  if (split < 0.00005) {
    return c;
  }
  vec4 r = sampleRaw(tex, p - vec2(split, 0.0), imgAspect, objPos, rightAnchored);
  vec4 b = sampleRaw(tex, p + vec2(split, 0.0), imgAspect, objPos, rightAnchored);
  return vec4(r.r, c.g, b.b, max(c.a, max(r.a, b.a)));
}

void main() {
  float prog = clamp(progress, 0.0, 1.0);
  if (prog <= 0.0002) {
    fragColor = sampleRaw(uTexA, uv, uAspectA, uPosA, uRightAnchoredA);
    return;
  }
  if (prog >= 0.9998) {
    fragColor = sampleRaw(uTexB, uv, uAspectB, uPosB, uRightAnchoredB);
    return;
  }

  float amount = smoothstep(0.0, 0.18, min(prog, 1.0 - prog));
  float speed = clamp(velocity, -3.0, 3.0);
  float y = uv.y - pointerY;
  float bow = bell(y * 3.45);
  float curl = cos(uv.y * 6.28 - 0.45) * 0.017;
  float edge = 1.125 - 1.25 * prog + amount * (curl + 0.035 * speed - 0.185 * tanh(speed * 0.62) * bow);
  float d = uv.x - edge;
  float w = 1.0 + 0.08 * sin(uv.y * 5.4 - prog * 4.0) - 0.16 * bow;
  float x = d / w;
  float lens = bell(x * (14.0 + 2.0 * bow));
  float band = bell(x * 6.2);

  vec2 p = uv;
  p.x += (x * 1.22 * lens - 0.004 * sin(x * 48.0) * band + 0.012 * speed * band) * amount * effects.x;
  p.y += (y * 0.023 * lens + 0.013 * sin(uv.y * 7.5 + x * 21.0) * band) * amount * effects.x;
  float split = (0.006 * lens + 0.0018 * band) * effects.y * amount;

  float mixEdge = smoothstep(-0.014, 0.014, d);
  vec4 colA = vec4(0.0);
  vec4 colB = vec4(0.0);
  if (mixEdge < 1.0) {
    colA = sampleSlide(uTexA, p, uAspectA, uPosA, uRightAnchoredA, split);
  }
  if (mixEdge > 0.0) {
    colB = sampleSlide(uTexB, p, uAspectB, uPosB, uRightAnchoredB, split);
  }
  vec4 color = mixEdge == 0.0 ? colA : (mixEdge == 1.0 ? colB : mix(colA, colB, mixEdge));

  float ridge = x + 0.023 * cos(uv.y * 6.28) + 0.008 + 0.008 * sin(uv.y * 14.0);
  float glint = smoothstep(-1.25, 1.25, speed);
  float gleam = 0.19 * bell(ridge * 63.0) + 0.095 * bell(ridge * 34.0);
  gleam += mix(0.23, 0.035, glint) * bell((ridge + 0.083) * 90.0);
  gleam += mix(0.052, 0.223, glint) * bell((ridge - 0.134) * 92.0);
  gleam += 0.075 * bell((ridge - 0.207) * 52.0) + 0.061 * bell((ridge + 0.174) * 44.0);
  color.rgb += amount * effects.z * (gleam * (1.0 - color.rgb * 0.62) + 0.13 * band * (0.53 - color.rgb)) * color.a;

  fragColor = color;
}
`;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function parseAxisToken(token: string, axis: 'x' | 'y'): number {
  const lower = token.trim().toLowerCase();
  if (lower === 'center') return 0.5;
  if (axis === 'x') {
    if (lower === 'left') return 0;
    if (lower === 'right') return 1;
  } else {
    if (lower === 'top') return 0;
    if (lower === 'bottom') return 1;
  }
  if (lower.endsWith('%')) {
    const num = Number.parseFloat(lower.slice(0, -1));
    if (Number.isFinite(num)) return clamp(num / 100, 0, 1);
  }
  const num = Number.parseFloat(lower);
  if (Number.isFinite(num)) {
    return clamp(num > 1 ? num / 100 : num, 0, 1);
  }
  return 0.5;
}

export function parseObjectPosition(pos?: string): [number, number] {
  if (!pos || !pos.trim()) return [0.5, 0.5];
  const parts = pos.trim().split(/\s+/);
  if (parts.length === 1) {
    const token = parts[0].toLowerCase();
    if (token === 'top' || token === 'bottom') {
      return [0.5, parseAxisToken(token, 'y')];
    }
    return [parseAxisToken(token, 'x'), 0.5];
  }
  return [parseAxisToken(parts[0], 'x'), parseAxisToken(parts[1], 'y')];
}

function wrapIndex(index: number, count: number): number {
  if (count <= 0) return 0;
  return ((index % count) + count) % count;
}

function compileShader(
  gl: WebGL2RenderingContext,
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

function uploadImageTexture(
  gl: WebGL2RenderingContext,
  img: HTMLImageElement,
  maxDim: number,
): WebGLTexture | null {
  const texture = gl.createTexture();
  if (!texture) return null;

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  const w = img.naturalWidth || img.width || 1;
  const h = img.naturalHeight || img.height || 1;

  if (w > maxDim || h > maxDim) {
    const scale = maxDim / Math.max(w, h);
    const targetW = Math.max(1, Math.round(w * scale));
    const targetH = Math.max(1, Math.round(h * scale));
    const offscreen = document.createElement('canvas');
    offscreen.width = targetW;
    offscreen.height = targetH;
    const ctx = offscreen.getContext('2d');
    if (ctx) {
      ctx.drawImage(img, 0, 0, targetW, targetH);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, offscreen);
      return texture;
    }
  }

  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  return texture;
}

interface TransitionPair {
  slideA: number;
  slideB: number;
  progress: number;
  target: number;
}

interface ActiveTween {
  from: number;
  to: number;
  start: number;
  length: number;
  momentum: number | null;
}

export function LiquidDrag({
  slides,
  activeIndex,
  onIndexChange,
  onImageError,
  onTransitionFrame,
  dragTargetRef,
  showArrows = false,
  prefersReducedMotion = false,
  introColorized = true,
  duration = 0.85,
  dragSensitivity = 1,
  distortion = 1,
  dispersion = 1,
  shine = 1,
  className = '',
}: LiquidDragProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const slidesRef = useRef(slides);
  slidesRef.current = slides;

  const onIndexChangeRef = useRef(onIndexChange);
  onIndexChangeRef.current = onIndexChange;

  const onImageErrorRef = useRef(onImageError);
  onImageErrorRef.current = onImageError;

  const onTransitionFrameRef = useRef(onTransitionFrame);
  onTransitionFrameRef.current = onTransitionFrame;

  const optionsRef = useRef({
    prefersReducedMotion,
    duration,
    dragSensitivity,
    distortion,
    dispersion,
    shine,
  });
  optionsRef.current = {
    prefersReducedMotion,
    duration,
    dragSensitivity,
    distortion,
    dispersion,
    shine,
  };

  const count = slides.length;
  const safeActiveIndex = wrapIndex(activeIndex, count);

  const settledIndexRef = useRef<number>(safeActiveIndex);
  const pairRef = useRef<TransitionPair>({
    slideA: safeActiveIndex,
    slideB: safeActiveIndex,
    progress: 0,
    target: 0,
  });
  const tweenRef = useRef<ActiveTween | null>(null);
  const velocityRef = useRef<number>(0);
  const pointerYRef = useRef<number>(0.5);
  const isDraggingRef = useRef<boolean>(false);
  const wakeRef = useRef<() => void>(() => {});

  const textureRecordsRef = useRef<SlideTextureRecord[]>([]);
  const glStateRef = useRef<{
    gl: WebGL2RenderingContext;
    program: WebGLProgram;
    vao: WebGLVertexArrayObject | null;
    vbo: WebGLBuffer | null;
    fallbackTex: WebGLTexture | null;
    maxTexDim: number;
    uniforms: {
      uTexA: WebGLUniformLocation | null;
      uTexB: WebGLUniformLocation | null;
      uAspectA: WebGLUniformLocation | null;
      uAspectB: WebGLUniformLocation | null;
      uPosA: WebGLUniformLocation | null;
      uPosB: WebGLUniformLocation | null;
      uRightAnchoredA: WebGLUniformLocation | null;
      uRightAnchoredB: WebGLUniformLocation | null;
      uCanvasAspect: WebGLUniformLocation | null;
      progress: WebGLUniformLocation | null;
      velocity: WebGLUniformLocation | null;
      pointerY: WebGLUniformLocation | null;
      effects: WebGLUniformLocation | null;
    };
  } | null>(null);

  const startTransition = (toIndex: number, dirHint?: 1 | -1) => {
    if (count <= 0) return;
    const fromIndex = settledIndexRef.current;
    if (toIndex === fromIndex && !tweenRef.current && !isDraggingRef.current) {
      return;
    }

    let dir = dirHint;
    if (!dir) {
      let delta = toIndex - fromIndex;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      dir = delta >= 0 ? 1 : -1;
    }

    settledIndexRef.current = toIndex;
    pointerYRef.current = 0.5;

    if (optionsRef.current.prefersReducedMotion || count <= 1) {
      pairRef.current = { slideA: toIndex, slideB: toIndex, progress: 0, target: 0 };
      tweenRef.current = null;
      velocityRef.current = 0;
      wakeRef.current();
      return;
    }

    // Always sweep cleanly between the exact two slides (fromIndex -> toIndex)
    // so direct GooeyNav jumps (e.g. 0 -> 2) never flash intermediate slides.
    if (dir > 0) {
      pairRef.current = { slideA: fromIndex, slideB: toIndex, progress: 0, target: 1 };
      tweenRef.current = {
        from: 0,
        to: 1,
        start: performance.now(),
        length: Math.max(0, optionsRef.current.duration) * 1000,
        momentum: null,
      };
    } else {
      pairRef.current = { slideA: toIndex, slideB: fromIndex, progress: 1, target: 0 };
      tweenRef.current = {
        from: 1,
        to: 0,
        start: performance.now(),
        length: Math.max(0, optionsRef.current.duration) * 1000,
        momentum: null,
      };
    }
    velocityRef.current = 0;
    wakeRef.current();
  };

  // Sync external activeIndex changes (e.g. GooeyNav click or 3s auto-advance)
  useEffect(() => {
    if (count <= 0) return;
    if (safeActiveIndex !== settledIndexRef.current) {
      startTransition(safeActiveIndex);
    } else if (prefersReducedMotion) {
      pairRef.current = {
        slideA: safeActiveIndex,
        slideB: safeActiveIndex,
        progress: 0,
        target: 0,
      };
      tweenRef.current = null;
      velocityRef.current = 0;
      wakeRef.current();
    }
  }, [safeActiveIndex, count, prefersReducedMotion]);

  // Initialize WebGL2 context, shaders, geometry, and on-demand RAF loop
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      setWebglUnavailable(true);
      return;
    }

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        premultipliedAlpha: true,
      });
    } catch {
      gl = null;
    }

    if (!gl) {
      setWebglUnavailable(true);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      setWebglUnavailable(true);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      setWebglUnavailable(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setWebglUnavailable(true);
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPosLoc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPosLoc);
    gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);

    const fallbackTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, fallbackTex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([0, 0, 0, 0]),
    );

    const rawMaxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const maxTexDim = Math.min(Number.isFinite(rawMaxTex) && rawMaxTex > 0 ? rawMaxTex : 2048, 2048);

    glStateRef.current = {
      gl,
      program,
      vao,
      vbo,
      fallbackTex,
      maxTexDim,
      uniforms: {
        uTexA: gl.getUniformLocation(program, 'uTexA'),
        uTexB: gl.getUniformLocation(program, 'uTexB'),
        uAspectA: gl.getUniformLocation(program, 'uAspectA'),
        uAspectB: gl.getUniformLocation(program, 'uAspectB'),
        uPosA: gl.getUniformLocation(program, 'uPosA'),
        uPosB: gl.getUniformLocation(program, 'uPosB'),
        uRightAnchoredA: gl.getUniformLocation(program, 'uRightAnchoredA'),
        uRightAnchoredB: gl.getUniformLocation(program, 'uRightAnchoredB'),
        uCanvasAspect: gl.getUniformLocation(program, 'uCanvasAspect'),
        progress: gl.getUniformLocation(program, 'progress'),
        velocity: gl.getUniformLocation(program, 'velocity'),
        pointerY: gl.getUniformLocation(program, 'pointerY'),
        effects: gl.getUniformLocation(program, 'effects'),
      },
    };

    let rafId = 0;
    let lastFrameTime = 0;

    const renderFrame = (now: number) => {
      rafId = 0;
      const dt = lastFrameTime ? clamp((now - lastFrameTime) / 1000, 0.001, 0.05) : 0.016;
      lastFrameTime = now;

      const state = glStateRef.current;
      const records = textureRecordsRef.current;
      const slideCount = records.length;
      if (!state || slideCount === 0) return;

      const opts = optionsRef.current;
      const pair = pairRef.current;
      const before = pair.progress;

      if (opts.prefersReducedMotion) {
        pair.progress = pair.target;
        tweenRef.current = null;
        velocityRef.current = 0;
      } else if (isDraggingRef.current) {
        // Critically damped follower from React Bits LiquidDrag — never overshoots
        const offset = pair.progress - pair.target;
        const decay = Math.exp(-20 * dt);
        const travel = (velocityRef.current + 20 * offset) * dt;
        pair.progress = clamp(pair.target + (offset + travel) * decay, 0, 1);
        velocityRef.current = (velocityRef.current - 20 * travel) * decay;
        if (Math.abs(pair.target - pair.progress) < 0.0001 && Math.abs(velocityRef.current) < 0.001) {
          pair.progress = pair.target;
          velocityRef.current = 0;
        }
      } else if (tweenRef.current) {
        const tw = tweenRef.current;
        const t = tw.length <= 0 ? 1 : clamp((now - tw.start) / tw.length, 0, 1);
        let ease = t * t * (3 - 2 * t);
        if (tw.momentum !== null) {
          const slope = 1 - tw.momentum;
          ease = (1 - (1 + 7 * t * slope) * Math.exp(-7 * t)) / (1 - (1 + 7 * slope) * Math.exp(-7));
        }
        pair.progress = clamp(tw.from + (tw.to - tw.from) * ease, 0, 1);
        const instVel = (pair.progress - before) / dt;
        velocityRef.current += (instVel - velocityRef.current) * (1 - Math.exp(-dt / 0.035));
        if (t >= 1) {
          const finalIdx = tw.to >= 0.5 ? pair.slideB : pair.slideA;
          pairRef.current = { slideA: finalIdx, slideB: finalIdx, progress: 0, target: 0 };
          tweenRef.current = null;
          velocityRef.current = 0;
        }
      }

      const recA = records[wrapIndex(pairRef.current.slideA, slideCount)];
      const recB = records[wrapIndex(pairRef.current.slideB, slideCount)];
      if (!recA || !recB) return;

      const { gl: ctx, program: prog, vao: vertexArray, fallbackTex: emptyTex, uniforms } = state;
      ctx.clearColor(0, 0, 0, 0);
      ctx.clear(ctx.COLOR_BUFFER_BIT);
      ctx.useProgram(prog);
      ctx.bindVertexArray(vertexArray);

      ctx.activeTexture(ctx.TEXTURE0);
      ctx.bindTexture(ctx.TEXTURE_2D, recA.texture ?? emptyTex);
      ctx.uniform1i(uniforms.uTexA, 0);

      ctx.activeTexture(ctx.TEXTURE1);
      ctx.bindTexture(ctx.TEXTURE_2D, recB.texture ?? emptyTex);
      ctx.uniform1i(uniforms.uTexB, 1);

      ctx.uniform1f(uniforms.uAspectA, recA.aspect);
      ctx.uniform1f(uniforms.uAspectB, recB.aspect);
      ctx.uniform2f(uniforms.uPosA, recA.objPos[0], recA.objPos[1]);
      ctx.uniform2f(uniforms.uPosB, recB.objPos[0], recB.objPos[1]);
      ctx.uniform1f(uniforms.uRightAnchoredA, recA.rightAnchored ? 1.0 : 0.0);
      ctx.uniform1f(uniforms.uRightAnchoredB, recB.rightAnchored ? 1.0 : 0.0);

      const canvasAspect = canvas.width / Math.max(canvas.height, 1);
      ctx.uniform1f(uniforms.uCanvasAspect, canvasAspect);
      ctx.uniform1f(uniforms.progress, pairRef.current.progress);
      ctx.uniform1f(uniforms.velocity, velocityRef.current);
      ctx.uniform1f(uniforms.pointerY, pointerYRef.current);
      ctx.uniform3f(uniforms.effects, opts.distortion, opts.dispersion, opts.shine);

      ctx.drawArrays(ctx.TRIANGLE_STRIP, 0, 4);

      const p = pairRef.current;
      const active =
        p.slideA !== p.slideB ||
        Boolean(tweenRef.current) ||
        isDraggingRef.current ||
        p.progress > 0.0002;
      onTransitionFrameRef.current?.({
        slideA: wrapIndex(p.slideA, slideCount),
        slideB: wrapIndex(p.slideB, slideCount),
        progress: p.progress,
        velocity: velocityRef.current,
        pointerY: pointerYRef.current,
        active,
      });

      const stillSettling =
        Boolean(tweenRef.current) ||
        (isDraggingRef.current &&
          (Math.abs(pairRef.current.progress - pairRef.current.target) > 0.0002 ||
            Math.abs(velocityRef.current) > 0.001));
      if (stillSettling) {
        wake();
      } else {
        lastFrameTime = 0;
      }
    };

    const wake = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };
    wakeRef.current = wake;

    const syncCanvasSize = () => {
      const stage = stageRef.current;
      if (!stage || !canvas || !gl) return;
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      wake();
    };

    syncCanvasSize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncCanvasSize)
        : null;
    if (resizeObserver && stageRef.current) {
      resizeObserver.observe(stageRef.current);
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(rafId);
      rafId = 0;
      setWebglUnavailable(true);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);

    wake();

    return () => {
      cancelAnimationFrame(rafId);
      wakeRef.current = () => {};
      resizeObserver?.disconnect();
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      const records = textureRecordsRef.current;
      for (const rec of records) {
        if (rec.texture) gl?.deleteTexture(rec.texture);
      }
      textureRecordsRef.current = [];
      if (fallbackTex) gl?.deleteTexture(fallbackTex);
      if (vbo) gl?.deleteBuffer(vbo);
      if (vao) gl?.deleteVertexArray(vao);
      gl?.deleteProgram(program);
      glStateRef.current = null;
    };
  }, []);

  // Diff slides by src & objectPosition & rightAnchored without resetting activeIndex
  useEffect(() => {
    const state = glStateRef.current;
    if (!state) return;

    let cancelled = false;
    const prevRecords = textureRecordsRef.current;
    const nextRecords: SlideTextureRecord[] = slides.map((slide, index) => {
      const existing = prevRecords[index];
      const objPos = parseObjectPosition(slide.objectPosition);
      const rightAnchored = Boolean(slide.rightAnchored);

      if (existing && existing.src === slide.src && existing.loaded) {
        return {
          ...existing,
          objPos,
          rightAnchored,
        };
      }

      if (existing?.texture && existing.src !== slide.src) {
        state.gl.deleteTexture(existing.texture);
      }

      const record: SlideTextureRecord = {
        src: slide.src,
        texture: null,
        aspect: 0.8,
        objPos,
        rightAnchored,
        loaded: false,
      };

      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (cancelled || !glStateRef.current) return;
        const tex = uploadImageTexture(
          glStateRef.current.gl,
          img,
          glStateRef.current.maxTexDim,
        );
        record.texture = tex;
        record.aspect = (img.naturalWidth || 1) / Math.max(img.naturalHeight || 1, 1);
        record.loaded = true;
        wakeRef.current();
      };
      img.onerror = () => {
        if (cancelled) return;
        onImageErrorRef.current?.(slide.id);
      };
      img.src = slide.src;

      return record;
    });

    for (let i = slides.length; i < prevRecords.length; i += 1) {
      const extra = prevRecords[i];
      if (extra?.texture) {
        state.gl.deleteTexture(extra.texture);
      }
    }

    textureRecordsRef.current = nextRecords;
    wakeRef.current();

    return () => {
      cancelled = true;
    };
  }, [slides]);

  // Pointer drag / flick interaction attached to dragTargetRef or stageRef
  useEffect(() => {
    const targetEl = dragTargetRef?.current ?? stageRef.current;
    if (!targetEl || count <= 1) return;

    let pointerId: number | null = null;
    let isPending = false;
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let lastTime = 0;
    let dragSpeed = 0;
    let originIndex = settledIndexRef.current;
    let virtualDelta = 0;

    const updateDragPair = (delta: number) => {
      const clampedDelta = clamp(delta, -1, 1);
      virtualDelta = clampedDelta;
      const slideCount = slidesRef.current.length;
      if (clampedDelta >= 0) {
        pairRef.current = {
          slideA: originIndex,
          slideB: wrapIndex(originIndex + 1, slideCount),
          progress: pairRef.current.slideA === originIndex ? pairRef.current.progress : 0,
          target: clampedDelta,
        };
      } else {
        const prevIdx = wrapIndex(originIndex - 1, slideCount);
        pairRef.current = {
          slideA: prevIdx,
          slideB: originIndex,
          progress: pairRef.current.slideB === originIndex ? pairRef.current.progress : 1,
          target: 1 + clampedDelta,
        };
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (
        target?.closest(
          'button, a, input, select, textarea, [role="button"], [data-no-drag], .gooey-nav',
        )
      ) {
        return;
      }

      pointerId = e.pointerId;
      isPending = true;
      isDragging = false;
      startX = e.clientX;
      startY = e.clientY;
      lastTime = e.timeStamp || performance.now();
      dragSpeed = 0;
      originIndex = settledIndexRef.current;
      virtualDelta = 0;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId) return;

      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (isPending && !isDragging) {
        if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          isPending = false;
          pointerId = null;
          return;
        }
        if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
          isDragging = true;
          isPending = false;
          isDraggingRef.current = true;
          tweenRef.current = null;
          velocityRef.current = 0;
          originIndex = settledIndexRef.current;
          pairRef.current = {
            slideA: originIndex,
            slideB: originIndex,
            progress: 0,
            target: 0,
          };
          try {
            targetEl.setPointerCapture?.(e.pointerId);
          } catch {
            // Ignore in environments without pointer capture support
          }
        }
      }

      if (!isDragging) return;

      const bounds = targetEl.getBoundingClientRect?.();
      const width = Math.max(bounds?.width || 0, 280);
      const height = Math.max(bounds?.height || 0, 1);
      const top = bounds?.top || 0;

      pointerYRef.current = clamp((e.clientY - top) / height, 0, 1);
      const nextDelta = clamp((-dx * optionsRef.current.dragSensitivity) / width, -1, 1);
      const now = e.timeStamp || performance.now();
      const stepSpeed = ((nextDelta - virtualDelta) * 1000) / Math.max(8, now - lastTime);
      dragSpeed = 0.4 * dragSpeed + 0.6 * stepSpeed;
      lastTime = now;

      updateDragPair(nextDelta);
      if (optionsRef.current.prefersReducedMotion) {
        pairRef.current.progress = pairRef.current.target;
      }
      wakeRef.current();
    };

    const finishDrag = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId) return;

      if (isDragging) {
        try {
          targetEl.releasePointerCapture?.(e.pointerId);
        } catch {
          // Ignore if not captured
        }

        const now = e.timeStamp || performance.now();
        const flick = e.type === 'pointerup' && now - lastTime < 100 && Math.abs(dragSpeed) > 0.55 && Math.abs(virtualDelta) > 0.025;
        const advance = e.type === 'pointerup' && (Math.abs(virtualDelta) > 0.15 || flick);
        const step = advance ? (virtualDelta > 0 ? 1 : -1) : 0;
        const slideCount = slidesRef.current.length;
        const nextIndex = wrapIndex(originIndex + step, slideCount);

        const pair = pairRef.current;
        const toTarget =
          step === 0
            ? pair.slideA === originIndex
              ? 0
              : 1
            : step > 0
              ? 1
              : 0;
        const distance = Math.abs(toTarget - pair.progress);
        const lead = pair.target - pair.progress;
        const momentum =
          distance > 0.001 && Math.abs(toTarget - pair.progress) > 0.001
            ? clamp((1.38 * lead) / (toTarget - pair.progress), 0, 1)
            : null;

        pair.target = toTarget;
        tweenRef.current = {
          from: pair.progress,
          to: toTarget,
          start: performance.now(),
          length: optionsRef.current.prefersReducedMotion
            ? 0
            : Math.max(0, optionsRef.current.duration) * 800,
          momentum,
        };

        settledIndexRef.current = nextIndex;
        if (optionsRef.current.prefersReducedMotion) {
          pairRef.current = { slideA: nextIndex, slideB: nextIndex, progress: 0, target: 0 };
          tweenRef.current = null;
          velocityRef.current = 0;
        }

        isDragging = false;
        isDraggingRef.current = false;
        wakeRef.current();

        onIndexChangeRef.current?.(nextIndex);
      }

      isPending = false;
      isDragging = false;
      isDraggingRef.current = false;
      pointerId = null;
    };

    targetEl.addEventListener('pointerdown', handlePointerDown);
    targetEl.addEventListener('pointermove', handlePointerMove);
    targetEl.addEventListener('pointerup', finishDrag);
    targetEl.addEventListener('pointercancel', finishDrag);

    return () => {
      targetEl.removeEventListener('pointerdown', handlePointerDown);
      targetEl.removeEventListener('pointermove', handlePointerMove);
      targetEl.removeEventListener('pointerup', finishDrag);
      targetEl.removeEventListener('pointercancel', finishDrag);
      isDraggingRef.current = false;
    };
  }, [dragTargetRef, count]);

  if (count === 0) {
    return null;
  }

  const activeSlide = slides[safeActiveIndex];
  const colorizeClass = `transition-[filter] duration-1000 ease-out ${
    introColorized
      ? 'grayscale-0 contrast-100 brightness-100'
      : 'grayscale contrast-110 brightness-90'
  }`;

  const handleStep = (delta: number) => {
    const nextIndex = wrapIndex(settledIndexRef.current + delta, count);
    startTransition(nextIndex, delta >= 0 ? 1 : -1);
    onIndexChange?.(nextIndex);
  };

  return (
    <div
      ref={stageRef}
      className={`liquid-drag-stage ${colorizeClass} ${className}`.trim()}
    >
      {webglUnavailable ? (
        <img
          src={activeSlide.src}
          alt={activeSlide.alt}
          draggable={false}
          onError={() => onImageError?.(activeSlide.id)}
          style={{
            objectPosition: activeSlide.objectPosition ?? 'center center',
            ...(activeSlide.rightAnchored
              ? {
                  WebkitMaskImage:
                    'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
                  maskImage:
                    'linear-gradient(to right, transparent 0%, black 28%, black 100%)',
                }
              : undefined),
          }}
          className={`liquid-drag-fallback-img hero-portrait-img ${
            activeSlide.rightAnchored ? 'md:left-auto md:w-[54%]' : ''
          }`}
        />
      ) : (
        <canvas
          ref={canvasRef}
          aria-label={activeSlide.alt}
          className="liquid-drag-canvas"
        />
      )}

      {showArrows && count > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => handleStep(-1)}
            className="liquid-drag-arrow liquid-drag-arrow--prev"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => handleStep(1)}
            className="liquid-drag-arrow liquid-drag-arrow--next"
          >
            ›
          </button>
        </>
      )}
    </div>
  );
}

export default LiquidDrag;
