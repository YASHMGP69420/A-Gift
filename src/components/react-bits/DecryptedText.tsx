import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+#';

export interface DecryptedTextProps {
  text: string;
  className?: string;
  speedMs?: number;
}

export function DecryptedText({
  text,
  className = '',
  speedMs = 28,
}: DecryptedTextProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [displayText, setDisplayText] = useState(text);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      setDisplayText(text);
      return;
    }

    let iteration = 0;
    const totalLength = text.length;
    const intervalId = window.setInterval(() => {
      iteration += 1;
      const next = text
        .split('')
        .map((char, index) => {
          if (char === ' ') return ' ';
          if (index < iteration) return char;
          return SCRAMBLE_CHARS[(index * 7 + iteration * 3) % SCRAMBLE_CHARS.length];
        })
        .join('');

      setDisplayText(next);
      if (iteration >= totalLength) {
        window.clearInterval(intervalId);
        setDisplayText(text);
      }
    }, speedMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [text, speedMs, prefersReducedMotion]);

  return (
    <span aria-label={text} className={className}>
      <span aria-hidden="true">{displayText}</span>
    </span>
  );
}
