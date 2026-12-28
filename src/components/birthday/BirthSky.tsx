import { useEffect, useRef } from 'react';
import { BIRTH_SKY } from '../../data/birthSky';
import stars from '../../data/brightStars.json';
import { altAz, project, siderealDegrees } from '../../services/skyMath';

const pad = (n: number) => String(n).padStart(2, '0');

function chosenMoment() {
  if (BIRTH_SKY.date) {
    return new Date(`${BIRTH_SKY.date}T${BIRTH_SKY.time ?? '00:00'}:00${BIRTH_SKY.utcOffset}`);
  }
  const now = new Date();
  return new Date(
    `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T21:00:00${BIRTH_SKY.utcOffset}`,
  );
}

function caption() {
  if (!BIRTH_SKY.date) return `Preview: tonight at 9 pm over ${BIRTH_SKY.city}.`;
  const day = new Date(`${BIRTH_SKY.date}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
  return `${BIRTH_SKY.city}, ${day}, ${BIRTH_SKY.time ?? 'midnight'}.`;
}

function draw(canvas: HTMLCanvasElement) {
  const size = canvas.clientWidth;
  const ctx = canvas.getContext('2d');
  if (!ctx || !size) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = canvas.height = Math.round(size * scale);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  const centre = size / 2;
  const radius = centre - 18;
  const sky = ctx.createRadialGradient(centre, centre, 0, centre, centre, radius);
  sky.addColorStop(0, '#1d1a3a');
  sky.addColorStop(1, '#07060f');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(centre, centre, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff40';
  ctx.stroke();

  const lst = siderealDegrees(chosenMoment(), BIRTH_SKY.longitude);
  ctx.textBaseline = 'middle';
  for (const [ra, dec, mag, name] of stars as [number, number, number, string?][]) {
    const { alt, az } = altAz(ra, dec, lst, BIRTH_SKY.latitude);
    if (alt < 0) continue;
    const p = project(alt, az, radius);
    const x = centre + p.x;
    const y = centre + p.y;
    ctx.globalAlpha = Math.max(0.35, 1 - mag / 6);
    ctx.fillStyle = '#fff6e8';
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.6, (5 - mag) * 0.5) * Math.min(1, size / 520 + 0.25), 0, Math.PI * 2);
    ctx.fill();
    if (name) {
      ctx.globalAlpha = 0.7;
      ctx.font = '11px sans-serif';
      const left = x > centre;
      ctx.textAlign = left ? 'right' : 'left';
      ctx.fillText(name, x + (left ? -8 : 8), y);
    }
  }

  ctx.globalAlpha = 0.8;
  ctx.textAlign = 'center';
  ctx.font = '600 12px sans-serif';
  ctx.fillStyle = '#f3c9d2';
  const edge = radius + 9;
  ctx.fillText('N', centre, centre - edge);
  ctx.fillText('S', centre, centre + edge);
  ctx.fillText('E', centre - edge, centre);
  ctx.fillText('W', centre + edge, centre);
  ctx.globalAlpha = 1;
}

/** Drawn once on a 2D canvas (and again on resize): no animation loop, no WebGL. */
export function BirthSky() {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    draw(canvas);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => draw(canvas));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="birth-sky"
      aria-label="Her sky"
      className="relative mx-auto max-w-[1440px] px-5 py-16 text-center text-white md:py-24"
    >
      <p className="font-label text-xs font-semibold uppercase tracking-[0.22em] text-accent">
        Written above you
      </p>
      <h2 className="mt-3 font-display text-[clamp(36px,5vw,64px)] font-bold uppercase leading-[0.95] tracking-[-0.02em]">
        {BIRTH_SKY.date ? 'The sky the night you arrived' : 'Your sky'}
      </h2>
      <canvas
        ref={ref}
        role="img"
        aria-label={`Star chart. ${caption()}`}
        className="mx-auto mt-10 aspect-square w-full max-w-[640px]"
      />
      <p className="mt-6 font-sans text-base text-[#e8dfe6]">{caption()}</p>
      <p className="mt-2 font-sans text-[11px] text-[#808080]">
        Star data:{' '}
        <a className="underline" href="https://github.com/astronexus/HYG-Database" target="_blank" rel="noreferrer">
          HYG Database
        </a>{' '}
        by David Nash,{' '}
        <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
          CC BY-SA 4.0
        </a>
        , trimmed.
      </p>
    </section>
  );
}
