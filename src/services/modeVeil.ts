import type { EditorialMode } from './dateMode';

/**
 * Change between Regular and Birthday mode: a soft sky fades over the page,
 * the page swaps underneath, then the new page's pieces rise in one by one
 * as the sky clears. Only opacity, translate, scale and rotate are animated.
 */
const COVER_MS = 650;
const REVEAL_MS = 1100;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

// Same colours as the birthday page's twilight backdrop
const SKY = {
  birthday:
    'radial-gradient(ellipse 90% 45% at 50% 78%, rgba(245,166,35,0.28), rgba(243,229,171,0.08) 45%, transparent 75%), linear-gradient(180deg, #070B1A 0%, #121936 34%, #242146 62%, #3e2644 100%)',
  regular: '#000',
};

let running = false;
const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));
const nextPaint = () =>
  new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));

function layer(css: string) {
  const el = document.createElement('div');
  el.style.cssText = css;
  return el;
}

/** Stars stay with the sky; lanterns drift on above the new page. */
function decorate(sky: HTMLElement, drift: HTMLElement) {
  for (let i = 0; i < 40; i++) {
    const star = layer(
      `position:absolute;left:${(i * 61.8) % 100}%;top:${(i * 37.3) % 62}%;width:${1 + (i % 3)}px;height:${1 + (i % 3)}px;border-radius:50%;background:#FFF8E7`,
    );
    sky.appendChild(star);
    star.animate([{ opacity: 0.15 }, { opacity: 0.9 }, { opacity: 0.15 }], {
      duration: 1100 + (i % 5) * 220,
      delay: (i % 7) * 90,
      iterations: Infinity,
    });
  }
  for (let i = 0; i < 11; i++) {
    const size = 12 + (i % 4) * 6;
    const lantern = layer(
      `position:absolute;left:${6 + ((i * 41) % 88)}%;top:100%;width:${size}px;height:${size * 1.35}px;border-radius:45% 45% 38% 38%;background:linear-gradient(180deg,#FFF7E0,#FDBA74 45%,#EA580C);box-shadow:0 0 ${size}px ${size / 3}px rgba(245,166,35,0.35)`,
    );
    drift.appendChild(lantern);
    const rise = window.innerHeight * (0.45 + (i % 5) * 0.14);
    lantern.animate(
      [
        { translate: '0 0', opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { opacity: 0.9, offset: 0.65 },
        { translate: `${(i % 2 ? 1 : -1) * 28}px ${-rise}px`, opacity: 0 },
      ],
      { duration: 2600 + (i % 3) * 300, delay: (i % 6) * 110, easing: 'ease-out', fill: 'both' },
    );
  }
}

/** Bring the freshly swapped page in piece by piece. */
function riseIn() {
  const enter = (selector: string, from: Keyframe, delay: number, step = 0, duration = 850) => {
    document.querySelectorAll<HTMLElement>(selector).forEach((el, i) => {
      el.animate([{ opacity: 0, ...from }, {}], {
        duration,
        delay: delay + i * step,
        easing: EASE,
        fill: 'backwards',
      });
    });
  };
  enter('.hero-portrait-frame', { scale: '1.06' }, 80, 0, 1200);
  enter('.bunting-garland svg', { translate: '0 -24px' }, 250);
  enter('.bunting-flag', { translate: '0 -46px', rotate: '-14deg' }, 300, 28, 700);
  enter('.hero-stage-frame > header', { translate: '0 -18px' }, 380);
  enter('.hero-stage-frame > div:last-child > *', { translate: '0 44px' }, 520, 160);
  enter('[aria-label="Editorial Marquee"]', { translate: '0 30px' }, 820);
}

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

  const veil = layer('position:fixed;inset:0;z-index:90;overflow:hidden');
  veil.setAttribute('aria-hidden', 'true');
  veil.dataset.testid = 'mode-veil';
  const sky = layer(`position:absolute;inset:0;background:${SKY[mode]}`);
  const drift = layer('position:absolute;inset:0');
  veil.append(sky, drift);
  document.body.appendChild(veil);

  sky.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: COVER_MS,
    easing: 'ease-in-out',
    fill: 'forwards',
  });
  if (mode === 'birthday') decorate(sky, drift);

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
    riseIn();
    veil.style.pointerEvents = 'none';
    sky.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: REVEAL_MS,
      easing: 'ease-in-out',
      fill: 'forwards',
    });
    // Let the last lanterns finish rising
    await wait(mode === 'birthday' ? 2500 : REVEAL_MS);
  };

  void run().finally(() => {
    veil.remove();
    running = false;
  });
}
