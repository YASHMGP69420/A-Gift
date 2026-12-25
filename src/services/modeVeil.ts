import type { EditorialMode } from './dateMode';

/**
 * Curtain between Regular and Birthday mode: it grows from the last tap,
 * the page swaps while fully covered, then the curtain melts away.
 * Only transform and opacity are animated, to stay light on the GPU.
 */
const COVER_MS = 560;
const REVEAL_MS = 620;
const HOLD_MS = 320;
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';

const THEMES = {
  birthday: {
    circle: 'radial-gradient(circle, #3b0a1c 0%, #16040c 55%, #050203 100%)',
    eyebrow: '01 · 07',
    title: 'Happy Birthday, Sipra',
    petals: ['#E11D48', '#FDA4AF', '#F3E5AB'],
  },
  regular: {
    circle: 'radial-gradient(circle, #141414 0%, #000000 70%)',
    eyebrow: 'SM',
    title: 'Portfolio',
    petals: [] as string[],
  },
};

let lastTap: { x: number; y: number; at: number } | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointerdown',
    (e) => {
      lastTap = { x: e.clientX, y: e.clientY, at: Date.now() };
    },
    { capture: true, passive: true },
  );
}

let running = false;
const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));
const nextPaint = () =>
  new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));

export function runModeVeil(mode: EditorialMode, commit: () => void) {
  const canAnimate =
    typeof window !== 'undefined' &&
    typeof document.body.animate === 'function' &&
    !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  if (!canAnimate || running) {
    commit();
    return;
  }
  running = true;

  const theme = THEMES[mode];
  const { innerWidth: w, innerHeight: h } = window;
  const fresh = lastTap && Date.now() - lastTap.at < 1500 ? lastTap : null;
  const x = fresh?.x ?? w / 2;
  const y = fresh?.y ?? h / 2;
  const radius = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 4;

  const veil = document.createElement('div');
  veil.setAttribute('aria-hidden', 'true');
  veil.dataset.testid = 'mode-veil';
  veil.style.cssText = 'position:fixed;inset:0;z-index:90;overflow:hidden';

  const circle = document.createElement('div');
  circle.style.cssText = `position:absolute;left:${x - radius}px;top:${y - radius}px;width:${radius * 2}px;height:${radius * 2}px;border-radius:50%;background:${theme.circle};transform:scale(0)`;

  const label = document.createElement('div');
  label.style.cssText =
    'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;color:#fff;opacity:0';
  label.innerHTML = `<span class="font-label" style="font-size:13px;letter-spacing:0.5em;color:#F3E5AB">${theme.eyebrow}</span><span class="font-display" style="font-size:clamp(28px,5vw,60px);font-weight:700;line-height:1.1">${theme.title}</span>`;
  veil.append(circle, label);
  document.body.appendChild(veil);

  circle.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], {
    duration: COVER_MS,
    easing: EASE,
    fill: 'forwards',
  });
  label.animate(
    [
      { opacity: 0, transform: 'translateY(18px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { duration: 420, delay: COVER_MS - 220, easing: 'ease-out', fill: 'forwards' },
  );

  theme.petals.length &&
    Array.from({ length: 12 }, (_, i) => {
      const petal = document.createElement('span');
      const angle = (Math.PI * 2 * i) / 12;
      const reach = 140 + (i % 3) * 90;
      petal.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:10px;height:17px;border-radius:50%/60% 60% 40% 40%;background:${theme.petals[i % theme.petals.length]}`;
      veil.appendChild(petal);
      petal.animate(
        [
          { transform: 'translate(0,0) rotate(0deg)', opacity: 0 },
          { opacity: 1, offset: 0.15 },
          {
            transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach + 90}px) rotate(${200 + i * 40}deg)`,
            opacity: 0,
          },
        ],
        { duration: 1300, delay: 120, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)', fill: 'both' },
      );
    });

  const run = async () => {
    // Fetch the birthday bundle while covering, so the swap has no loading gap
    const ready =
      mode === 'birthday'
        ? import('../components/sections/BirthdayExperience').catch(() => undefined)
        : Promise.resolve();
    await wait(COVER_MS);
    await Promise.race([ready, wait(1500)]);
    commit();
    await nextPaint();
    await wait(HOLD_MS);
    veil.style.pointerEvents = 'none';
    veil.animate(
      [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(1.08)' },
      ],
      { duration: REVEAL_MS, easing: 'ease-in-out', fill: 'forwards' },
    );
    await wait(REVEAL_MS);
  };

  void run().finally(() => {
    veil.remove();
    running = false;
  });
}
