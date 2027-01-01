// Each animating petal is its own GPU layer, so keep the number small
const MAX_PETALS = 14;

/** Spawns one short-lived petal at a viewport point and lets it drift and fade. */
export function dropPetal(
  x: number,
  y: number,
  color: string,
  { dx, dy, fall, size = 1, duration = 900 }: { dx: number; dy: number; fall: number; size?: number; duration?: number },
) {
  if (document.documentElement.dataset.quietZone === 'true') return;
  if (document.querySelectorAll('[data-cursor-petal]').length >= MAX_PETALS) return;
  const petal = document.createElement('span');
  if (typeof petal.animate !== 'function') return;
  petal.setAttribute('aria-hidden', 'true');
  petal.dataset.cursorPetal = '';
  petal.style.cssText = `position:fixed;left:${x - 4}px;top:${y - 7}px;width:${8 * size}px;height:${14 * size}px;border-radius:50%/60% 60% 40% 40%;background:${color};pointer-events:none;z-index:60`;
  document.body.appendChild(petal);
  const turn = (Math.atan2(dy, dx) * 180) / Math.PI + 90 + Math.random() * 60;
  petal.animate(
    [
      { transform: `translate(0px, 0px) rotate(${turn}deg)`, opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) rotate(${turn + 120}deg)`, opacity: 0.9, offset: 0.45 },
      { transform: `translate(${dx * 1.15}px, ${dy + fall}px) rotate(${turn + 260}deg)`, opacity: 0 },
    ],
    { duration, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
  ).onfinish = () => petal.remove();
}

export function clearPetals() {
  document.querySelectorAll('[data-cursor-petal]').forEach((el) => el.remove());
}
