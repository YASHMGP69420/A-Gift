import { useEffect, useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from 'motion/react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export interface ScrollRevealProps {
  text: string;
  className?: string;
  baseOpacity?: number;
}

export function ScrollReveal({
  text,
  className = '',
  baseOpacity = 0.22,
}: ScrollRevealProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const tokens = useMemo(() => text.split(/(\s+)/), [text]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || prefersReducedMotion || typeof window === 'undefined') {
      return;
    }

    const words = el.querySelectorAll<HTMLElement>('[data-scroll-word]');
    if (words.length === 0) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        {
          opacity: baseOpacity,
          willChange: 'opacity',
        },
        {
          opacity: 1,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            end: 'bottom 45%',
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        },
      );
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, [baseOpacity, prefersReducedMotion, text]);

  return (
    <p ref={containerRef} aria-label={text} className={className}>
      {tokens.map((token, index) => {
        if (/^\s+$/.test(token)) {
          return <span key={`ws-${index}`}>{token}</span>;
        }
        return (
          <span
            key={`word-${index}`}
            data-scroll-word=""
            aria-hidden="true"
            style={{ opacity: prefersReducedMotion ? 1 : baseOpacity }}
            className="inline-block transition-opacity duration-200"
          >
            {token}
          </span>
        );
      })}
    </p>
  );
}
