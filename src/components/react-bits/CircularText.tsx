import { useId } from 'react';
import { useTheme } from '../../context/ThemeContext';

export interface CircularTextProps {
  text: string;
  size?: number;
  className?: string;
}

export function CircularText({
  text,
  size = 112,
  className = '',
}: CircularTextProps) {
  const { prefersReducedMotion } = useTheme();
  const pathId = useId();

  return (
    <div
      aria-hidden="true"
      data-testid="circular-text-stamp"
      style={{ width: size, height: size }}
      className={`group relative inline-flex items-center justify-center select-none ${className}`}
    >
      <svg
        viewBox="0 0 120 120"
        className={`h-full w-full overflow-visible ${
          prefersReducedMotion
            ? ''
            : 'animate-[spin_24s_linear_infinite] group-hover:[animation-duration:7s]'
        }`}
      >
        <defs>
          <path
            id={pathId}
            d="M 60, 60 m -44, 0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="10.2"
          fontWeight="600"
          letterSpacing="2.8"
          className="font-label uppercase"
        >
          <textPath href={`#${pathId}`} startOffset="0%">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="pointer-events-none absolute h-2 w-2 rounded-full bg-accent" />
    </div>
  );
}
