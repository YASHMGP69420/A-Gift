import { useEffect, useRef, useState, type RefObject } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText as GSAPSplitText } from 'gsap/SplitText';
import { useTheme } from '../../context/ThemeContext';

gsap.registerPlugin(GSAPSplitText, ScrollTrigger);

export interface SplitTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  stagger?: number;
  duration?: number;
  delay?: number;
  scrollTrigger?: boolean;
}

export function SplitText({
  text,
  as = 'p',
  className,
  stagger = 0.04,
  duration = 0.8,
  delay = 0,
  scrollTrigger = true,
}: SplitTextProps) {
  const { prefersReducedMotion } = useTheme();
  const textRef = useRef<HTMLElement | null>(null);
  const [fontsReady, setFontsReady] = useState(() => {
    if (typeof document === 'undefined' || !document.fonts?.ready) {
      return true;
    }
    return false;
  });

  useEffect(() => {
    if (typeof document === 'undefined' || !document.fonts?.ready) {
      setFontsReady(true);
      return;
    }

    let active = true;
    document.fonts.ready
      .then(() => {
        if (active) {
          setFontsReady(true);
        }
      })
      .catch(() => {
        if (active) {
          setFontsReady(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion || !fontsReady || !textRef.current) {
        return;
      }

      const split = GSAPSplitText.create(textRef.current, {
        type: 'lines',
      });

      if (split.lines.length > 0) {
        if (scrollTrigger) {
          const trigger = ScrollTrigger.create({
            trigger: textRef.current,
            start: 'top 92%',
            once: true,
            onEnter: () => {
              gsap.fromTo(
                split.lines,
                { y: 24, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration,
                  stagger,
                  delay,
                  ease: 'power3.out',
                },
              );
            },
          });
          return () => {
            trigger.kill();
            split.revert();
          };
        }

        gsap.fromTo(
          split.lines,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration,
            stagger,
            delay,
            ease: 'power3.out',
          },
        );
      }

      return () => {
        split.revert();
      };
    },
    {
      scope: textRef,
      dependencies: [
        text,
        fontsReady,
        prefersReducedMotion,
        stagger,
        duration,
        delay,
        scrollTrigger,
      ],
    },
  );

  const Tag = as;

  return (
    <Tag
      ref={textRef as RefObject<never>}
      className={className}
      aria-label={text}
    >
      {text}
    </Tag>
  );
}
