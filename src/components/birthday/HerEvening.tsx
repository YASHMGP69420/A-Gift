import './HerEvening.css';

// Colours taken from her outfits: rust organza, periwinkle, champagne, sage, rose
const PETAL_COLORS = ['#C2562F', '#8E9BEF', '#E8C77E', '#9CB39A', '#D4507A'];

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

/** Lanterns over mountains and a river: the break between birthday sections. */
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
      </svg>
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

/** Mirrorwork glints, shooting stars, and a few falling petals. */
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
      {Array.from({ length: 8 }, (_, i) => (
        <span
          key={`p${i}`}
          className="her-petal"
          style={{ left: `${(i * 12.7 + 4) % 94}%`, background: PETAL_COLORS[i % PETAL_COLORS.length], animationDelay: `${i * 1.6}s` }}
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
