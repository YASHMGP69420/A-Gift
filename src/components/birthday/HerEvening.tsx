import { useId } from 'react';
import './HerEvening.css';

export function JhumkaDivider() {
  return (
    <div className="her-jhumka" aria-hidden="true">
      <i />
      <svg viewBox="0 0 22 40" fill="#D8C79B">
        <path d="M11 0v6" stroke="#D8C79B" />
        <circle cx="11" cy="9" r="3.5" />
        <path d="M11 13c7 0 9 8 10 15H1c1-7 3-15 10-15z" />
        <circle cx="3" cy="32" r="2" />
        <circle cx="8.5" cy="34" r="2" />
        <circle cx="13.5" cy="34" r="2" />
        <circle cx="19" cy="32" r="2" />
      </svg>
      <i />
    </div>
  );
}

/** Lanterns over mountains, turquoise-lit ripples, and a drifting wooden boat (from sip17, sip32). */
export function RiverDivider() {
  return (
    <div className="her-divider" aria-hidden="true">
      <svg viewBox="0 0 1200 300" preserveAspectRatio="none">
        <path d="M0 190 130 112 230 160 390 74 540 168 690 100 830 172 990 88 1110 150 1200 120V232H0Z" fill="#1E274A" opacity="0.82" />
        <path d="M0 214 170 156 320 205 480 148 650 212 820 160 1000 214 1200 168V232H0Z" fill="#141C3A" />
        <path d="M0 226Q300 214 600 228T1200 222V300H0Z" fill="#0C1228" />
        <g className="her-ripples" stroke="#D8C79B" strokeWidth="1.5" strokeLinecap="round">
          <path d="M90 250h80M300 272h55M470 244h130M690 266h70M880 248h120M1060 278h60M180 286h40M590 288h90" />
        </g>
        {/* Subtle turquoise step shimmer accents inspired by sip32 / sip33 */}
        <g className="her-ripples-teal" stroke="#5EEAD4" strokeWidth="1.8" strokeLinecap="round">
          <path d="M180 258h86M490 262h104M770 274h82M945 260h94M340 282h66" />
        </g>
      </svg>
      {/* Drifting traditional wooden river boat with rounded bamboo canopy & bow lantern (inspired by sip17) */}
      <div className="her-boat" data-testid="river-boat">
        <svg viewBox="0 0 118 52" fill="none" aria-hidden="true">
          {/* Upturned wooden hull */}
          <path
            d="M4 28 Q16 39 58 40 Q94 39 112 24 L106 27 Q92 33 58 34 Q24 33 10 27 Z"
            fill="#1D1726"
            stroke="#D8C79B"
            strokeOpacity="0.68"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          {/* Rounded arched bamboo canopy */}
          <path
            d="M34 31 Q37 15 58 14 Q79 15 82 31 Z"
            fill="#141322"
            stroke="#D8C79B"
            strokeOpacity="0.58"
            strokeWidth="1"
          />
          <path d="M46 15 Q46 23 46 32 M58 14 L58 32 M70 15 Q70 23 70 32" stroke="#D8C79B" strokeOpacity="0.28" strokeWidth="0.8" />
          {/* Thin angled oar resting off stern */}
          <line x1="22" y1="29" x2="10" y2="41" stroke="#D8C79B" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" />
          {/* Curved lantern post & warm bow lantern */}
          <path d="M103 26 Q105 18 106 14" stroke="#D8C79B" strokeOpacity="0.72" strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="106" cy="14" r="2.8" fill="#FFFDF5" />
        </svg>
        <span className="her-boat-glow" />
        <span className="her-boat-reflect" />
        <span className="her-boat-wake" />
      </div>
      {Array.from({ length: 9 }, (_, i) => {
        const left = `${5 + ((i * 41) % 90)}%`;
        const size = 12 + (i % 3) * 5;
        const delay = `${-i * 0.9}s`;
        return (
          <span key={i}>
            <b
              className="her-sky-lantern"
              style={{ left, top: `${6 + ((i * 17) % 34)}%`, width: size, height: size * 1.35, animationDelay: delay }}
            />
            <b className="her-reflection" style={{ left, width: size * 0.7, animationDelay: delay }} />
          </span>
        );
      })}
    </div>
  );
}

/** Sambalpuri / Ikat double-diamond weave border in muted handloom tones (sip32, sip33, sip34). */
export function IkatDivider({ className = '' }: { className?: string }) {
  const uid = useId().replace(/:/g, '');
  const leftId = `ikat-fade-l-${uid}`;
  const rightId = `ikat-fade-r-${uid}`;

  return (
    <div className={`her-ikat ${className}`} aria-hidden="true" data-testid="ikat-divider">
      <svg viewBox="0 0 380 26" preserveAspectRatio="xMidYMid meet" fill="none">
        <defs>
          <linearGradient id={leftId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#D8C79B" stopOpacity="0" />
            <stop offset="100%" stopColor="#D8C79B" stopOpacity="0.62" />
          </linearGradient>
          <linearGradient id={rightId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#D8C79B" stopOpacity="0.62" />
            <stop offset="100%" stopColor="#D8C79B" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1="13" x2="112" y2="13" stroke={`url(#${leftId})`} strokeWidth="0.9" />
        <line x1="268" y1="13" x2="380" y2="13" stroke={`url(#${rightId})`} strokeWidth="0.9" />
        {[130, 160, 190, 220, 250].map((cx, i) => {
          const isCenter = i === 2;
          const outerW = isCenter ? 11 : 7;
          const outerH = isCenter ? 10 : 6.5;
          const innerW = isCenter ? 5.5 : 3.2;
          const innerH = isCenter ? 5 : 3;
          return (
            <g key={cx}>
              <polygon
                points={`${cx},${13 - outerH} ${cx + outerW},13 ${cx},${13 + outerH} ${cx - outerW},13`}
                stroke={isCenter ? '#C86D8E' : '#D8C79B'}
                strokeOpacity={isCenter ? 0.85 : 0.65}
                strokeWidth={isCenter ? '1.2' : '0.95'}
              />
              <polygon
                points={`${cx},${13 - innerH} ${cx + innerW},13 ${cx},${13 + innerH} ${cx - innerW},13`}
                stroke={i % 2 === 1 ? '#6EB8B2' : '#D8C79B'}
                strokeOpacity="0.72"
                strokeWidth="0.8"
              />
              <circle
                cx={cx}
                cy="13"
                r={isCenter ? 2 : 1.3}
                fill={i % 2 === 1 ? '#6EB8B2' : isCenter ? '#F3E5AB' : '#C86D8E'}
                fillOpacity="0.88"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/** Delicate hand-drawn white lakeside blossom cluster with sage sepals (inspired by sip31). */
export function WhiteBlossom({ className = '' }: { className?: string }) {
  const petalPath = 'M0 -1 C-3.2 -4 -3.6 -9.8 0 -12.6 C3.6 -9.8 3.2 -4 0 -1 Z';
  return (
    <svg viewBox="0 0 68 54" className={`her-blossom ${className}`} fill="none" aria-hidden="true">
      {/* Subtle sage sepal leaves tucked beneath the cluster */}
      <path d="M16 34 Q8 39 5 46 Q14 45 20 38 Z" fill="#9CB39A" fillOpacity="0.58" />
      <path d="M46 28 Q56 32 61 40 Q51 39 44 32 Z" fill="#6EB8B2" fillOpacity="0.46" />
      <g transform="translate(24 25)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d={petalPath}
            transform={`rotate(${deg})`}
            fill="#FAF8F5"
            fillOpacity="0.92"
            stroke="#D8C79B"
            strokeOpacity="0.48"
            strokeWidth="0.55"
          />
        ))}
        <circle cx="0" cy="0" r="2.7" fill="#FDE68A" fillOpacity="0.95" />
        <circle cx="0" cy="0" r="1.2" fill="#D97706" fillOpacity="0.45" />
      </g>
      <g transform="translate(46 18) scale(0.72)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d={petalPath}
            transform={`rotate(${deg})`}
            fill="#FAF8F5"
            fillOpacity="0.84"
            stroke="#D8C79B"
            strokeOpacity="0.42"
            strokeWidth="0.55"
          />
        ))}
        <circle cx="0" cy="0" r="2.5" fill="#FDE68A" fillOpacity="0.9" />
      </g>
      <g transform="translate(40 37) scale(0.56)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <path
            key={deg}
            d={petalPath}
            transform={`rotate(${deg})`}
            fill="#FAF8F5"
            fillOpacity="0.78"
            stroke="#D8C79B"
            strokeOpacity="0.38"
            strokeWidth="0.55"
          />
        ))}
        <circle cx="0" cy="0" r="2.4" fill="#FDE68A" fillOpacity="0.85" />
      </g>
    </svg>
  );
}

/** Overhanging swaying organic leaf sprig inspired by sip29 and sip21. */
export function CanopySprig({ side }: { side: 'left' | 'right' }) {
  const leafPath = 'M0 0 C5 -7 16 -8 24 -1 C17 6 6 7 0 0 Z';
  return (
    <svg
      viewBox="0 0 180 120"
      className={`her-canopy her-canopy--${side}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M-4 4 Q48 22 98 54 Q128 74 156 84" stroke="#D8C79B" strokeOpacity="0.55" strokeWidth="1.35" strokeLinecap="round" />
      <path d="M32 15 Q26 42 42 62" stroke="#9CB39A" strokeOpacity="0.5" strokeWidth="1" strokeLinecap="round" />
      {[
        { x: 34, y: 15, rot: -42, s: 1.05, fill: '#9CB39A', op: 0.56 },
        { x: 58, y: 27, rot: 22, s: 1.15, fill: '#6EB8B2', op: 0.46 },
        { x: 82, y: 43, rot: -28, s: 1.1, fill: '#9CB39A', op: 0.52 },
        { x: 108, y: 58, rot: 28, s: 0.98, fill: '#D8C79B', op: 0.44 },
        { x: 132, y: 74, rot: -18, s: 0.9, fill: '#9CB39A', op: 0.48 },
        { x: 38, y: 44, rot: 46, s: 0.88, fill: '#6EB8B2', op: 0.42 },
        { x: 42, y: 60, rot: 14, s: 0.82, fill: '#9CB39A', op: 0.48 },
      ].map((leaf, i) => (
        <path
          key={i}
          d={leafPath}
          transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.rot}) scale(${leaf.s})`}
          fill={leaf.fill}
          fillOpacity={leaf.op}
        />
      ))}
    </svg>
  );
}

/** Delicate fairy-light swag centered between the corner canopies (zero overlap, varied bulbs). */
export function FairyLightSwag() {
  const bulbs = [
    { x: 18, y: 24, d: '0s', size: 'sm' },
    { x: 26, y: 38, d: '-0.8s', size: 'lg' },
    { x: 35, y: 41, d: '-1.6s', size: 'md' },
    { x: 43, y: 28, d: '-2.3s', size: 'sm' },
    { x: 57, y: 28, d: '-1.1s', size: 'sm' },
    { x: 65, y: 41, d: '-2.0s', size: 'md' },
    { x: 74, y: 38, d: '-0.3s', size: 'lg' },
    { x: 82, y: 24, d: '-1.7s', size: 'sm' },
  ] as const;

  return (
    <div className="her-fairylights" aria-hidden="true" data-testid="fairy-light-swag">
      <svg viewBox="0 0 1000 70" preserveAspectRatio="none">
        <path
          d="M120 8 Q305 68 492 8 M508 8 Q695 68 880 8"
          fill="none"
          stroke="#F3E5AB"
          strokeOpacity="0.4"
          strokeWidth="1.1"
        />
      </svg>
      {bulbs.map((b, i) => (
        <span
          key={i}
          className={`her-fairy-bulb${b.size === 'sm' ? ' her-fairy-bulb--sm' : b.size === 'lg' ? ' her-fairy-bulb--lg' : ''}`}
          style={{ left: `${b.x}%`, top: `${b.y}px`, animationDelay: b.d }}
        />
      ))}
    </div>
  );
}

/** Subtle shooting stars crossing the night sky every ~3–5 seconds (transform + opacity only). */
export function ShootingStars() {
  const stars = [
    { top: '14%', left: '18%', dur: '4.1s', delay: '0.2s', len: '110px' },
    { top: '26%', left: '62%', dur: '4.8s', delay: '2.1s', len: '96px' },
    { top: '10%', left: '80%', dur: '5.3s', delay: '3.7s', len: '124px' },
  ] as const;

  return (
    <div className="her-shooting-stars" aria-hidden="true">
      {stars.map((s, i) => (
        <span
          key={i}
          className="her-shooting-star"
          style={{
            top: s.top,
            left: s.left,
            width: s.len,
            animationDuration: s.dur,
            animationDelay: s.delay,
          }}
        />
      ))}
    </div>
  );
}

/** Mirrorwork glints and shooting stars. */
export function HerDetails() {
  return (
    <div className="her-details" aria-hidden="true">
      <ShootingStars />
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={`g${i}`}
          className="her-glint"
          style={{ left: `${(i * 61.8 + 7) % 96}%`, top: `${(i * 37.3 + 5) % 70}%`, animationDelay: `${(i % 7) * 0.5}s` }}
        />
      ))}
    </div>
  );
}

export function WishDawn() {
  return (
    <div className="her-dawn" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <span
          key={i}
          className="her-lantern"
          style={{ left: `${6 + ((i * 41) % 88)}%`, animationDelay: `${(i % 5) * 0.45}s` }}
        />
      ))}
    </div>
  );
}
