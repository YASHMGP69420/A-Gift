import { useEffect, useRef } from 'react';
import { subscribeFrame, subscribePointerMove } from '../../services/frameHub';

/** A small flower for each hero look: rose, jasmine, cornflower, periwinkle. */
const FLOWERS = [
  { petals: 6, rx: 4.2, ry: 5.6, offset: 5, heart: '#FDE68A', swirl: true },
  { petals: 5, rx: 2.8, ry: 6.4, offset: 5.6, heart: '#F59E0B', swirl: false },
  { petals: 9, rx: 2, ry: 6, offset: 5.6, heart: '#FACC15', swirl: false },
  { petals: 5, rx: 4.4, ry: 5.4, offset: 5, heart: '#FFFFFF', swirl: false },
] as const;

export function CursorFlower({
  lookIndex,
  color,
  className = '',
  alive = false,
}: {
  lookIndex: number;
  color: string;
  className?: string;
  /** Petals sway with pointer motion and scatter on click */
  alive?: boolean;
}) {
  const index = ((lookIndex % FLOWERS.length) + FLOWERS.length) % FLOWERS.length;
  const flower = FLOWERS[index];
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!alive) return undefined;

    let last: { x: number; y: number } | null = null;
    let vx = 0;
    let vy = 0;
    let spin = 0;
    let stop: (() => void) | null = null;

    // Runs only while the pointer is moving, then unsubscribes itself
    const tick = () => {
      const svg = svgRef.current;
      if (!svg) return;
      const speed = Math.min(Math.hypot(vx, vy) / 30, 1);
      const nx = speed ? vx / Math.hypot(vx, vy) : 0;
      const ny = speed ? vy / Math.hypot(vx, vy) : 0;
      spin = (spin + vx * 0.35) % 360;

      svg.querySelector('[data-bloom]')?.setAttribute('transform', `rotate(${spin})`);
      svg.querySelectorAll('[data-petal]').forEach((petal, i) => {
        const base = (360 / flower.petals) * i;
        const rad = ((base + spin) * Math.PI) / 180;
        const ux = Math.sin(rad);
        const uy = -Math.cos(rad);
        // Petals behind the motion stretch out; side petals are swept backwards
        const trail = -(ux * nx + uy * ny) * speed;
        const sweep = (uy * nx - ux * ny) * speed * 30;
        petal.setAttribute('transform', `rotate(${base + sweep}) scale(1 ${1 + trail * 0.45})`);
      });

      vx *= 0.86;
      vy *= 0.86;
      if (Math.hypot(vx, vy) < 0.1) {
        vx = 0;
        vy = 0;
        stop?.();
        stop = null;
      }
    };

    const unsubscribeMove = subscribePointerMove((event) => {
      if (last) {
        vx = vx * 0.5 + (event.clientX - last.x) * 0.5;
        vy = vy * 0.5 + (event.clientY - last.y) * 0.5;
      }
      last = { x: event.clientX, y: event.clientY };
      stop ??= subscribeFrame(tick);
    });

    // Click: the flower squeezes shut and springs open while loose petals drift down
    const onPointerDown = (event: PointerEvent) => {
      const svg = svgRef.current;
      if (!svg || typeof svg.animate !== 'function') return;

      svg.animate(
        [
          { transform: 'scale(1) rotate(0deg)' },
          { transform: 'scale(0.35) rotate(90deg)', offset: 0.3 },
          { transform: 'scale(1.35) rotate(180deg)', offset: 0.7 },
          { transform: 'scale(1) rotate(180deg)' },
        ],
        { duration: 520, easing: 'ease-out' },
      );

      for (let i = 0; i < flower.petals; i++) {
        const angle = (Math.PI * 2 * i) / flower.petals + Math.random() * 0.6;
        const reach = 30 + Math.random() * 26;
        const dx = Math.cos(angle) * reach;
        const dy = Math.sin(angle) * reach;
        const petal = document.createElement('span');
        petal.setAttribute('aria-hidden', 'true');
        petal.dataset.cursorPetal = '';
        petal.style.cssText = `position:fixed;left:${event.clientX - 4}px;top:${event.clientY - 7}px;width:8px;height:14px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:${color};pointer-events:none;z-index:60`;
        document.body.appendChild(petal);
        const turn = (angle * 180) / Math.PI + 90;
        const fall = petal.animate(
          [
            { transform: `translate(0px, 0px) rotate(${turn}deg)`, opacity: 1 },
            { transform: `translate(${dx}px, ${dy}px) rotate(${turn + 120}deg)`, opacity: 0.95, offset: 0.45 },
            { transform: `translate(${dx * 1.15}px, ${dy + 55}px) rotate(${turn + 260}deg)`, opacity: 0 },
          ],
          { duration: 800 + Math.random() * 300, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
        );
        fall.onfinish = () => petal.remove();
      }
    };
    window.addEventListener('pointerdown', onPointerDown);

    return () => {
      stop?.();
      unsubscribeMove();
      window.removeEventListener('pointerdown', onPointerDown);
      document.querySelectorAll('[data-cursor-petal]').forEach((el) => el.remove());
    };
  }, [alive, color, flower]);

  return (
    <svg
      // Remounting on look change replays the bloom animation
      key={index}
      ref={svgRef}
      data-testid="cursor-flower"
      data-flower={index}
      viewBox="-12 -12 24 24"
      aria-hidden="true"
      className={`cursor-flower ${className}`}
    >
      <g data-bloom>
      {Array.from({ length: flower.petals }, (_, i) => (
        <ellipse
          key={i}
          data-petal
          cy={-flower.offset}
          rx={flower.rx}
          ry={flower.ry}
          fill={color}
          stroke="rgba(0,0,0,0.35)"
          strokeWidth={0.6}
          transform={`rotate(${(360 / flower.petals) * i})`}
        />
      ))}
      <circle r={3} fill={flower.heart} />
      {flower.swirl ? (
        <path d="M-1.5 0a1.5 1.5 0 1 1 1.5 1.5" fill="none" stroke="#9F1239" strokeWidth={0.8} />
      ) : null}
      </g>
    </svg>
  );
}
