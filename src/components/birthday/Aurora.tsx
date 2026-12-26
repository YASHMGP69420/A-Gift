import './Aurora.css';

// Each ribbon: a wavy curtain with a soft top and bottom edge, in her colours
const RIBBONS = [
  { color: '#8E9BEF', opacity: 0.5, d: 'M0 150C180 60 330 240 560 150S920 30 1200 120V330C960 250 780 420 540 340S190 290 0 390Z' },
  { color: '#E8C3C4', opacity: 0.36, d: 'M0 260C220 170 400 330 640 240S1000 180 1200 250V420C1000 360 820 500 590 440S210 420 0 500Z' },
  { color: '#9CB39A', opacity: 0.32, d: 'M0 70C200 150 420 0 660 80S1010 170 1200 40V210C1010 300 820 160 620 230S220 290 0 220Z' },
];

/** Slow northern lights. Plain gradients and transforms only: no blur, no canvas. */
export function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      {RIBBONS.map((ribbon, i) => (
        <svg key={ribbon.color} className={`aurora-ribbon aurora-ribbon--${i}`} viewBox="0 0 1200 600" preserveAspectRatio="none">
          <defs>
            <linearGradient id={`aurora-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={ribbon.color} stopOpacity="0" />
              <stop offset="0.55" stopColor={ribbon.color} stopOpacity={ribbon.opacity} />
              <stop offset="1" stopColor={ribbon.color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={ribbon.d} fill={`url(#aurora-${i})`} />
        </svg>
      ))}
    </div>
  );
}
