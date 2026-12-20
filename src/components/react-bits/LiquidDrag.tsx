import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import './LiquidDrag.css';

export interface LiquidDragSlide {
  id: string;
  src: string;
  alt: string;
  objectPosition?: string;
  rightAnchored?: boolean;
}

export interface LiquidDragProps {
  slides: readonly LiquidDragSlide[];
  activeIndex: number;
  onIndexChange?: (index: number) => void;
  onImageError?: (slideId: string) => void;
  dragTargetRef?: RefObject<HTMLElement | null>;
  showArrows?: boolean;
  prefersReducedMotion?: boolean;
  introColorized?: boolean;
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
out vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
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
uniform float uBlend;
uniform float uVelocity;
uniform float uDirection;

vec2 coverUV(vec2 uv, float canvasAspect, float imgAspect, vec2 objPos) {
  vec2 scale = vec2(
    min(canvasAspect / max(imgAspect, 0.0001), 1.0),
    min(imgAspect / max(canvasAspect, 0.0001), 1.0)
  );
  vec2 offset = objPos * (1.0 - scale);
  return clamp(offset + uv * scale, 0.001, 0.999);
}

vec4 sampleSlide(
  sampler2D tex,
  vec2 uv,
  float imgAspect,
  vec2 objPos,
  float rightAnchored
) {
  if (rightAnchored > 0.5 && uCanvasAspect > 1.0) {
    float panelWidth = 0.54;
    float panelStart = 1.0 - panelWidth;
    if (uv.x < panelStart) {
      return vec4(0.0);
    }
    float localX = (uv.x - panelStart) / panelWidth;
    vec2 localUv = vec2(localX, uv.y);
    float panelAspect = uCanvasAspect * panelWidth;
    vec2 sampledUv = coverUV(localUv, panelAspect, imgAspect, objPos);
    vec4 col = texture(tex, sampledUv);
    float edgeMask = smoothstep(0.0, 0.28, localX);
    return vec4(col.rgb * edgeMask, col.a * edgeMask);
  }
  vec2 sampledUv = coverUV(uv, uCanvasAspect, imgAspect, objPos);
  return texture(tex, sampledUv);
}

void main() {
  float t = clamp(uBlend, 0.0, 1.0);

  if (t <= 0.0005) {
    fragColor = sampleSlide(uTexA, vUv, uAspectA, uPosA, uRightAnchoredA);
    return;
  }
  if (t >= 0.9995) {
    fragColor = sampleSlide(uTexB, vUv, uAspectB, uPosB, uRightAnchoredB);
    return;
  }

  float dir = uDirection >= 0.0 ? 1.0 : -1.0;
  float arc = sin(t * 3.14159265);
  float velBoost = clamp(abs(uVelocity) * 0.25, 0.0, 0.45);

  float wave1 = sin(vUv.y * 8.5 + t * 5.2 * dir) * 0.045;
  float wave2 = sin(vUv.y * 17.0 - t * 7.5 * dir) * 0.018;
  float wave = (wave1 + wave2) * arc;

  float front = mix(-0.18, 1.18, dir > 0.0 ? (1.0 - t) : t);
  float distToSeam = vUv.x + wave - front;
  float seamWidth = 0.22 + velBoost * 0.14;
  float seamFactor = exp(- (distToSeam * distToSeam) / max(seamWidth * seamWidth * 0.35, 0.001));

  float dispAmp = (0.045 + velBoost * 0.05) * arc * (0.35 + 0.65 * seamFactor);
  vec2 disp = vec2(
    dir * dispAmp * (0.7 + 0.3 * cos(vUv.y * 12.0)),
    wave * 0.35 * seamFactor
  );

  float mixMask = smoothstep(-seamWidth * 0.5, seamWidth * 0.5, dir > 0.0 ? distToSeam : -distToSeam);
  float chroma = (0.008 + velBoost * 0.012) * arc * seamFactor;

  vec2 uvA = clamp(vUv - disp * mixMask, 0.0, 1.0);
  vec2 uvB = clamp(vUv + disp * (1.0 - mixMask), 0.0, 1.0);

  vec4 colA_R = sampleSlide(uTexA, clamp(uvA + vec2(chroma, 0.0), 0.0, 1.0), uAspectA, uPosA, uRightAnchoredA);
  vec4 colA_G = sampleSlide(uTexA, uvA, uAspectA, uPosA, uRightAnchoredA);
  vec4 colA_B = sampleSlide(uTexA, clamp(uvA - vec2(chroma, 0.0), 0.0, 1.0), uAspectA, uPosA, uRightAnchoredA);
  vec4 colA = vec4(colA_R.r, colA_G.g, colA_B.b, colA_G.a);

  vec4 colB_R = sampleSlide(uTexB, clamp(uvB + vec2(chroma, 0.0), 0.0, 1.0), uAspectB, uPosB, uRightAnchoredB);
  vec4 colB_G = sampleSlide(uTexB, uvB, uAspectB, uPosB, uRightAnchoredB);
  vec4 colB_B = sampleSlide(uTexB, clamp(uvB - vec2(chroma, 0.0), 0.0, 1.0), uAspectB, uPosB, uRightAnchoredB);
  vec4 colB = vec4(colB_R.r, colB_G.g, colB_B.b, colB_G.a);

  vec4 blended = mix(colB, colA, mixMask);
  float shine = seamFactor * arc * 0.14;
  blended.rgb += vec3(shine);

  fragColor = blended;
}
`;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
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
    if (Number.isFinite(num)) return clamp01(num / 100);
  }
  const num = Number.parseFloat(lower);
  if (Number.isFinite(num)) {
    return clamp01(num > 1 ? num / 100 : num);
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

export function LiquidDrag({
  slides,
  activeIndex,
  onIndexChange,
  onImageError,
  dragTargetRef,
  showArrows = false,
  prefersReducedMotion = false,
  introColorized = true,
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

  const reducedMotionRef = useRef(prefersReducedMotion);
  reducedMotionRef.current = prefersReducedMotion;

  const count = slides.length;
  const safeActiveIndex = wrapIndex(activeIndex, count);

  const currentPosRef = useRef<number>(safeActiveIndex);
  const targetPosRef = useRef<number>(safeActiveIndex);
  const velocityRef = useRef<number>(0);
  const directionRef = useRef<number>(1);
  const isDraggingRef = useRef<boolean>(false);
  const lastReportedIndexRef = useRef<number>(safeActiveIndex);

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
      uBlend: WebGLUniformLocation | null;
      uVelocity: WebGLUniformLocation | null;
      uDirection: WebGLUniformLocation | null;
    };
  } | null>(null);

  // Sync external activeIndex -> targetPos via shortest-path ring delta
  useEffect(() => {
    if (count <= 0) return;
    lastReportedIndexRef.current = safeActiveIndex;
    const currentTargetWrapped = wrapIndex(Math.round(targetPosRef.current), count);
    if (currentTargetWrapped !== safeActiveIndex) {
      let delta = safeActiveIndex - currentTargetWrapped;
      if (delta > count / 2) delta -= count;
      if (delta < -count / 2) delta += count;
      if (delta !== 0) {
        directionRef.current = delta > 0 ? 1 : -1;
      }
      targetPosRef.current = Math.round(targetPosRef.current) + delta;
    }
    if (prefersReducedMotion) {
      currentPosRef.current = targetPosRef.current;
      velocityRef.current = 0;
    }
  }, [safeActiveIndex, count, prefersReducedMotion]);

  // Initialize WebGL2 context, shaders, geometry, and RAF loop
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
        uBlend: gl.getUniformLocation(program, 'uBlend'),
        uVelocity: gl.getUniformLocation(program, 'uVelocity'),
        uDirection: gl.getUniformLocation(program, 'uDirection'),
      },
    };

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
    };

    syncCanvasSize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncCanvasSize)
        : null;
    if (resizeObserver && stageRef.current) {
      resizeObserver.observe(stageRef.current);
    }

    let rafId = 0;
    let lastFrameTime = performance.now();

    const renderFrame = (now: number) => {
      rafId = requestAnimationFrame(renderFrame);
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      const state = glStateRef.current;
      const records = textureRecordsRef.current;
      const slideCount = records.length;
      if (!state || slideCount === 0) return;

      if (reducedMotionRef.current) {
        currentPosRef.current = targetPosRef.current;
        velocityRef.current = 0;
      } else if (!isDraggingRef.current) {
        const diff = targetPosRef.current - currentPosRef.current;
        const stiffness = 140;
        const damping = 18;
        const accel = diff * stiffness - velocityRef.current * damping;
        velocityRef.current += accel * dt;
        currentPosRef.current += velocityRef.current * dt;

        if (Math.abs(diff) < 0.0005 && Math.abs(velocityRef.current) < 0.0005) {
          currentPosRef.current = targetPosRef.current;
          velocityRef.current = 0;
        }
      }

      const pos = currentPosRef.current;
      const floorIdx = Math.floor(pos);
      const frac = pos - floorIdx;
      const idxA = wrapIndex(floorIdx, slideCount);
      const idxB = wrapIndex(floorIdx + 1, slideCount);

      const recA = records[idxA];
      const recB = records[idxB];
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
      ctx.uniform1f(uniforms.uBlend, frac);
      ctx.uniform1f(uniforms.uVelocity, velocityRef.current);
      ctx.uniform1f(uniforms.uDirection, directionRef.current);

      ctx.drawArrays(ctx.TRIANGLE_STRIP, 0, 4);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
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
      };
      img.onerror = () => {
        if (cancelled) return;
        onImageErrorRef.current?.(slide.id);
      };
      img.src = slide.src;

      return record;
    });

    // Clean up any extra textures if slides array shrank
    for (let i = slides.length; i < prevRecords.length; i += 1) {
      const extra = prevRecords[i];
      if (extra?.texture) {
        state.gl.deleteTexture(extra.texture);
      }
    }

    textureRecordsRef.current = nextRecords;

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
    let lastX = 0;
    let lastTime = 0;
    let dragStartPos = Math.round(targetPosRef.current);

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
      lastX = e.clientX;
      lastTime = performance.now();
      dragStartPos = Math.round(targetPosRef.current);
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
          try {
            targetEl.setPointerCapture?.(e.pointerId);
          } catch {
            // Ignore in environments without pointer capture support
          }
        }
      }

      if (!isDragging) return;

      const now = performance.now();
      const dt = Math.max((now - lastTime) / 1000, 0.016);
      const stepDx = e.clientX - lastX;
      const width = Math.max(targetEl.getBoundingClientRect?.().width || 0, 280);
      const posDelta = -stepDx / width;

      targetPosRef.current += posDelta;
      currentPosRef.current = targetPosRef.current;
      velocityRef.current = Math.max(-6, Math.min(6, posDelta / dt));
      if (posDelta !== 0) {
        directionRef.current = posDelta > 0 ? 1 : -1;
      }

      lastX = e.clientX;
      lastTime = now;
    };

    const finishDrag = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId) return;

      if (isDragging) {
        try {
          targetEl.releasePointerCapture?.(e.pointerId);
        } catch {
          // Ignore if not captured
        }

        const totalDelta = targetPosRef.current - dragStartPos;
        const projected = totalDelta + velocityRef.current * 0.12;
        let nextPos = dragStartPos;

        if (projected > 0.15) {
          nextPos = dragStartPos + 1;
          directionRef.current = 1;
        } else if (projected < -0.15) {
          nextPos = dragStartPos - 1;
          directionRef.current = -1;
        }

        targetPosRef.current = nextPos;
        if (reducedMotionRef.current) {
          currentPosRef.current = nextPos;
          velocityRef.current = 0;
        }

        const slideCount = slidesRef.current.length;
        const wrapped = wrapIndex(nextPos, slideCount);
        if (wrapped !== lastReportedIndexRef.current) {
          lastReportedIndexRef.current = wrapped;
          onIndexChangeRef.current?.(wrapped);
        }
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
    const nextPos = Math.round(targetPosRef.current) + delta;
    directionRef.current = delta >= 0 ? 1 : -1;
    targetPosRef.current = nextPos;
    if (prefersReducedMotion) {
      currentPosRef.current = nextPos;
      velocityRef.current = 0;
    }
    const wrapped = wrapIndex(nextPos, count);
    if (wrapped !== lastReportedIndexRef.current) {
      lastReportedIndexRef.current = wrapped;
      onIndexChange?.(wrapped);
    }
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
