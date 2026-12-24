import { useEffect, useRef, useState, type RefObject } from 'react';

/** Earring position inside hero-03-expanded.jpg, as fractions of the image. */
const SPOT = { x: 0.777, y: 0.434, w: 0.045, h: 0.13 };
const RATIO = 1344 / 756;

function chime() {
  const Audio = window.AudioContext;
  if (!Audio) return;
  const ctx = new Audio();
  [1568, 2093, 2637, 3136].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const at = ctx.currentTime + i * 0.07;
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.09, at + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + 1);
  });
  window.setTimeout(() => void ctx.close(), 1600);
}

/** Invisible hotspot over the jhumka: click to make it swing and tinkle. */
export function JhumkaChime({
  containerRef,
  src,
  objectPosition,
}: {
  containerRef: RefObject<HTMLDivElement | null>;
  src: string;
  objectPosition: string;
}) {
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number; iw: number; ih: number } | null>(null);
  const swingRef = useRef<HTMLSpanElement | null>(null);

  const measure = () => {
    const host = containerRef.current;
    const img = host?.querySelector<HTMLImageElement>(`img[src="${src}"]`);
    if (!host || !img) return;
    const r = img.getBoundingClientRect();
    const h = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    // Reproduce object-fit: cover to find where the earring landed
    const scale = Math.max(r.width / RATIO, r.height) ;
    const ih = scale;
    const iw = ih * RATIO;
    const [px, py] = objectPosition.split(' ').map((v) => (v.endsWith('%') ? parseFloat(v) / 100 : 0.5));
    const ox = (r.width - iw) * (px ?? 0.5);
    const oy = (r.height - ih) * (py ?? 0.5);
    setBox({
      left: r.left - h.left + ox + (SPOT.x - SPOT.w / 2) * iw,
      top: r.top - h.top + oy + (SPOT.y - SPOT.h / 2) * ih,
      width: SPOT.w * iw,
      height: SPOT.h * ih,
      iw,
      ih,
    });
  };

  useEffect(() => {
    // The portrait eases in, so measure again once it has settled
    const timers = [50, 1000, 2200].map((ms) => window.setTimeout(measure, ms));
    window.addEventListener('resize', measure);
    return () => {
      timers.forEach(window.clearTimeout);
      window.removeEventListener('resize', measure);
    };
  }, [src, objectPosition]);

  const ring = () => {
    measure();
    chime();
    const el = swingRef.current;
    if (!el || typeof el.animate !== 'function') return;
    el.animate(
      [0, 11, -9, 7, -5, 3, -1.5, 0].map((deg, i) => ({
        transform: `rotate(${deg}deg)`,
        opacity: i === 0 || i === 7 ? 0 : 1,
      })),
      { duration: 1500, easing: 'ease-in-out' },
    );
  };

  return (
    <button
      type="button"
      aria-label="Chime the jhumka"
      data-cursor="CHIME"
      onPointerEnter={measure}
      onClick={ring}
      className="absolute z-[15] cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-accent-soft"
      style={box ?? { display: 'none' }}
    >
      {box ? (
        <span
          ref={swingRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0"
          style={{
            transformOrigin: '50% 0%',
            backgroundImage: `url(${src})`,
            backgroundSize: `${box.iw}px ${box.ih}px`,
            backgroundPosition: `${-(SPOT.x - SPOT.w / 2) * box.iw}px ${-(SPOT.y - SPOT.h / 2) * box.ih}px`,
            maskImage: 'radial-gradient(closest-side, black 62%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(closest-side, black 62%, transparent 100%)',
          }}
        />
      ) : null}
    </button>
  );
}
