import { useEffect, useRef } from 'react';
import { subscribeFrame, subscribePointerMove } from '../../services/frameHub';
import { clearPetals, dropPetal } from '../fun/petals';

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

  // Read through a ref so a look change never restarts the idle timer or clears petals
  const latest = useRef({ color, flower });
  latest.current = { color, flower };

  useEffect(() => {
    if (!alive) return undefined;

    let last: { x: number; y: number } | null = null;
    let vx = 0;
    let vy = 0;
    let spin = 0;
    let stop: (() => void) | null = null;

    // Runs only while the pointer is moving, then unsubscribes itself
    const tick = () => {
      const { flower } = latest.current;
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

    // Hold to bloom: the flower swells while pressed and bursts on release
    let pressedAt = 0;
    let grow: Animation | null = null;

    const cancelHold = () => {
      grow?.cancel();
      grow = null;
      pressedAt = 0;
    };

    const onPointerDown = (event: PointerEvent) => {
      const svg = svgRef.current;
      if (event.button > 0 || !svg || typeof svg.animate !== 'function') return;
      cancelHold();
      pressedAt = performance.now();
      grow = svg.animate(
        [{ transform: 'scale(1) rotate(0deg)' }, { transform: 'scale(2.6) rotate(140deg)' }],
        { duration: 1400, delay: 150, easing: 'ease-out', fill: 'forwards' },
      );
    };

    const onPointerUp = (event: PointerEvent) => {
      const { color, flower } = latest.current;
      const svg = svgRef.current;
      if (!pressedAt || !svg) return;
      const charge = Math.min(1, Math.max(0, performance.now() - pressedAt - 150) / 1400);
      cancelHold();

      svg.animate(
        [
          { transform: `scale(${1 + charge * 1.6})` },
          { transform: 'scale(0.35) rotate(90deg)', offset: 0.3 },
          { transform: 'scale(1.35) rotate(180deg)', offset: 0.7 },
          { transform: 'scale(1) rotate(180deg)' },
        ],
        { duration: 520, easing: 'ease-out' },
      );

      const count = flower.petals + Math.round(charge * 30);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.6;
        const reach = (30 + Math.random() * 26) * (1 + charge * 2.5);
        dropPetal(event.clientX, event.clientY, color, {
          dx: Math.cos(angle) * reach,
          dy: Math.sin(angle) * reach,
          fall: 55 + charge * 40,
          size: 1 + charge * 0.5,
          duration: 800 + Math.random() * 300 + charge * 600,
        });
      }
    };

    // Petal trail: quick movement sheds a petal now and then
    let lastShed = 0;
    let previous: { x: number; y: number } | null = null;
    const unsubscribeTrail = subscribePointerMove((event) => {
      const now = performance.now();
      if (previous) {
        const mx = event.clientX - previous.x;
        const my = event.clientY - previous.y;
        if (Math.hypot(mx, my) > 34 && now - lastShed > 90) {
          lastShed = now;
          dropPetal(event.clientX, event.clientY, latest.current.color, {
            dx: -mx * 0.3 + (Math.random() - 0.5) * 24,
            dy: -my * 0.3 + (Math.random() - 0.5) * 24,
            fall: 40,
            size: 0.75,
          });
        }
      }
      previous = { x: event.clientX, y: event.clientY };
    });

    // Butterfly visitor: lands on the flower after a few quiet seconds
    let idleTimer = 0;
    let butterfly: HTMLSpanElement | null = null;

    const shoo = () => {
      const leaving = butterfly;
      butterfly = null;
      if (!leaving) return;
      leaving.animate(
        [{ opacity: 1 }, { transform: 'translate(70px, -90px) rotate(30deg)', opacity: 0 }],
        { duration: 600, easing: 'ease-in', fill: 'forwards' },
      ).onfinish = () => leaving.remove();
    };

    const land = () => {
      const { color } = latest.current;
      const host = svgRef.current?.parentElement;
      if (!host || butterfly || typeof host.animate !== 'function') return;
      butterfly = document.createElement('span');
      butterfly.className = 'cursor-butterfly';
      butterfly.dataset.testid = 'cursor-butterfly';
      butterfly.innerHTML = `<svg viewBox="-14 -12 28 24"><g class="wing"><path d="M0 0C-6 -13-15 -8-11 -1C-15 7-6 11 0 2Z" fill="${color}" stroke="#fff" stroke-width="0.8"/></g><g class="wing"><path d="M0 0C6 -13 15 -8 11 -1C15 7 6 11 0 2Z" fill="${color}" stroke="#fff" stroke-width="0.8"/></g><path d="M0 -5V6M0 -5L-3 -10M0 -5L3 -10" stroke="#222" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`;
      host.appendChild(butterfly);
      butterfly.animate(
        [
          { transform: 'translate(-90px, -70px) rotate(-25deg)', opacity: 0 },
          { transform: 'translate(24px, -30px) rotate(20deg)', opacity: 1, offset: 0.6 },
          { transform: 'translate(0px, 0px) rotate(0deg)', opacity: 1 },
        ],
        { duration: 1600, easing: 'ease-out' },
      );
    };

    const restart = () => {
      shoo();
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(land, 4000);
    };
    const unsubscribeIdle = subscribePointerMove(restart);
    restart();

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerdown', restart);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', cancelHold);
    window.addEventListener('blur', cancelHold);

    return () => {
      stop?.();
      unsubscribeMove();
      unsubscribeTrail();
      unsubscribeIdle();
      cancelHold();
      window.clearTimeout(idleTimer);
      butterfly?.remove();
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerdown', restart);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', cancelHold);
      window.removeEventListener('blur', cancelHold);
      clearPetals();
    };
  }, [alive]);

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
