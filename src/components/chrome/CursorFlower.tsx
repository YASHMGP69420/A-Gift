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
}: {
  lookIndex: number;
  color: string;
  className?: string;
}) {
  const index = ((lookIndex % FLOWERS.length) + FLOWERS.length) % FLOWERS.length;
  const flower = FLOWERS[index];

  return (
    <svg
      // Remounting on look change replays the bloom animation
      key={index}
      data-testid="cursor-flower"
      data-flower={index}
      viewBox="-12 -12 24 24"
      aria-hidden="true"
      className={`cursor-flower ${className}`}
    >
      {Array.from({ length: flower.petals }, (_, i) => (
        <ellipse
          key={i}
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
    </svg>
  );
}
