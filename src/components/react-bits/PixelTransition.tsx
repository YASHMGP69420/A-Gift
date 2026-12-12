import { useMemo, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';

export interface PixelTransitionProps {
  firstContent: ReactNode;
  secondContent: ReactNode;
  gridSize?: number;
  pixelColor?: string;
  className?: string;
}

export function PixelTransition({
  firstContent,
  secondContent,
  gridSize = 6,
  pixelColor = 'var(--accent-primary)',
  className = '',
}: PixelTransitionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [isActive, setIsActive] = useState(false);

  const cells = useMemo(() => {
    const total = gridSize * gridSize;
    return Array.from({ length: total }, (_, index) => {
      const row = Math.floor(index / gridSize);
      const col = index % gridSize;
      // Deterministic editorial stagger delay (ms)
      const delayMs = ((row * 3 + col * 5) % 9) * 28;
      return { index, delayMs };
    });
  }, [gridSize]);

  return (
    <div
      onMouseEnter={() => setIsActive(true)}
      onMouseLeave={() => setIsActive(false)}
      onFocusCapture={() => setIsActive(true)}
      onBlurCapture={() => setIsActive(false)}
      className={`relative overflow-hidden ${className}`}
    >
      <div className="h-full w-full">{firstContent}</div>

      <div
        aria-hidden={!isActive}
        style={{ opacity: isActive ? 1 : 0 }}
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300 ease-out"
      >
        {secondContent}
      </div>

      {!prefersReducedMotion && (
        <div
          aria-hidden="true"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${gridSize}, minmax(0, 1fr))`,
          }}
          className="pointer-events-none absolute inset-0 z-20 grid"
        >
          {cells.map((cell) => (
            <span
              key={cell.index}
              style={{
                backgroundColor: pixelColor,
                opacity: isActive ? 0 : 0,
                transform: isActive ? 'scale(0.6)' : 'scale(0)',
                transitionDelay: `${cell.delayMs}ms`,
              }}
              className="block h-full w-full transition-all duration-200"
            />
          ))}
        </div>
      )}
    </div>
  );
}
