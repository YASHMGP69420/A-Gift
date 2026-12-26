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

export function RiversidePortrait() {
  return (
    <div className="her-portrait">
      <svg className="her-river" viewBox="0 0 1200 190" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 95 160 55 300 90 470 40 640 88 820 48 990 92 1200 60V190H0Z" fill="#1b1838" opacity="0.8" />
        <path d="M0 130Q300 108 600 128T1200 122V190H0Z" fill="#0d0c22" />
        <g stroke="#F5A623" strokeWidth="1.5" opacity="0.45">
          <path d="M120 150h90M330 168h60M520 148h150M760 164h80M940 150h120" />
        </g>
      </svg>
      <figure className="her-arch">
        <img
          src="/images/originals/sip27.webp"
          alt="Sipra Mohanty by the river at dusk"
          loading="lazy"
          decoding="async"
        />
      </figure>
    </div>
  );
}

/** Mirrorwork glints and a few falling petals. */
export function HerDetails() {
  return (
    <div className="her-details" aria-hidden="true">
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
