import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import {
  MESSAGES,
  NEAR_PX,
  NO_STEAL_SELECTOR,
  PAW_PX,
  STEAL_MS,
  canSteal,
  eyeOffset,
  type CatMood,
} from '../../services/catBehaviour';
import { CursorFlower } from '../chrome/CursorFlower';
import './BirthdayCat.css';
import { PixelCat } from './PixelCat';

const BLUSH = '#eaa0ae';

export function BirthdayCat() {
  const { activeLook, activeLookIndex, prefersReducedMotion } = useTheme();
  const [mood, setMood] = useState<CatMood>('nap');
  const [eyes, setEyes] = useState({ x: 0, y: 0 });
  const [leg, setLeg] = useState<'out' | 'back'>('out');
  const [message, setMessage] = useState('');
  const [hearts, setHearts] = useState(false);
  const [hidden, setHidden] = useState(false);

  const bodyRef = useRef<HTMLButtonElement | null>(null);
  const moodRef = useRef<CatMood>(mood);
  const timers = useRef<number[]>([]);
  const near = useRef(false);
  const lastSteal = useRef(-Infinity);
  const petDistance = useRef(0);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const messageIndex = useRef(0);

  const change = (next: CatMood) => {
    moodRef.current = next;
    setMood(next);
  };
  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  const settle = (ms: number, next: CatMood = 'nap') => {
    later(ms, () => {
      setMessage('');
      setHearts(false);
      change(next);
    });
  };

  const dropCursor = () => {
    document.documentElement.classList.remove('cat-has-cursor');
  };

  const steal = () => {
    clearTimers();
    lastSteal.current = Date.now();
    document.documentElement.classList.add('cat-has-cursor');
    setMessage('');
    setLeg('out');
    change('run');
    // Out for the first half, then turn around and come home.
    later(STEAL_MS / 2, () => {
      setLeg('back');
    });
    later(STEAL_MS, () => {
      dropCursor();
      change('nap');
    });
  };

  useEffect(() => {
    if (hidden || prefersReducedMotion) return;

    const onMove = (event: PointerEvent) => {
      const rect = bodyRef.current?.getBoundingClientRect();
      // While she has the flower, let her finish the run.
      if (!rect || event.pointerType === 'touch') return;
      if (document.documentElement.classList.contains('cat-has-cursor')) return;

      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const distance = Math.hypot(dx, dy);
      const overCat = Math.abs(dx) < rect.width / 2 && Math.abs(dy) < rect.height / 2;
      const previous = lastPoint.current;
      lastPoint.current = { x: event.clientX, y: event.clientY };

      if (moodRef.current === 'offended') return;

      if (overCat) {
        // Stroking back and forth over her makes her purr.
        if (previous) petDistance.current += Math.hypot(event.clientX - previous.x, event.clientY - previous.y);
        if (petDistance.current > 160 && moodRef.current !== 'purr') {
          petDistance.current = 0;
          clearTimers();
          setHearts(true);
          setMessage('Purrr…');
          change('purr');
          settle(2200, 'watch');
        }
        return;
      }

      if (distance > NEAR_PX) {
        if (near.current) {
          near.current = false;
          petDistance.current = 0;
          clearTimers();
          setMessage('');
          setHearts(false);
          change('watch');
          settle(2500);
        }
        return;
      }

      setEyes(eyeOffset(dx, dy));

      if (!near.current) {
        near.current = true;
        const wasAsleep = moodRef.current === 'nap';
        clearTimers();
        change(wasAsleep ? 'stretch' : 'watch');
        const overControl = Boolean((event.target as Element | null)?.closest?.(NO_STEAL_SELECTOR));
        const hasCustomCursor = document.documentElement.classList.contains('has-custom-cursor');
        const wantsIt =
          hasCustomCursor &&
          canSteal({ roll: Math.random(), now: Date.now(), lastStealAt: lastSteal.current, overControl });
        later(wasAsleep ? 1200 : 500, () => (wantsIt ? steal() : change('watch')));
        return;
      }

      if (moodRef.current === 'watch' || moodRef.current === 'paw') {
        const next = distance < PAW_PX ? 'paw' : 'watch';
        if (next !== moodRef.current) change(next);
      }
    };

    const giveBack = () => {
      if (!document.documentElement.classList.contains('cat-has-cursor')) return;
      clearTimers();
      dropCursor();
      setMessage('Hmph.');
      change('offended');
      settle(1500);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') giveBack();
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerdown', giveBack);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', giveBack);
      window.removeEventListener('keydown', onKey);
    };
    // Handlers only read refs and stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden, prefersReducedMotion]);

  useEffect(
    () => () => {
      clearTimers();
      dropCursor();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  if (hidden) return null;

  const pet = () => {
    clearTimers();
    setMessage(MESSAGES[messageIndex.current++ % MESSAGES.length]!);
    setHearts(true);
    change('purr');
    settle(2600);
  };

  const asleep = mood === 'nap';
  const happy = mood === 'purr';
  const flowerColor = activeLook?.palette.accentPrimary ?? BLUSH;

  return (
    <div className="bcat" data-testid="birthday-cat" data-mood={mood} data-leg={leg}>
      <div className="bcat-mover">
        {message && (
          <p className="bcat-bubble" role="status">
            {message}
          </p>
        )}
        <button type="button" ref={bodyRef} className="bcat-body" aria-label="Pet the cat" onClick={pet}>
          <div className="bcat-face">
            <svg viewBox="0 0 120 112" aria-hidden="true">
              <ellipse cx="62" cy="107" rx="48" ry="5" fill="#0006" />
              <g className="bcat-breathe">
                <PixelCat closed={asleep || happy || mood === 'offended'} eyes={eyes} />
              </g>
              {asleep && (
                <text className="bcat-z" x="94" y="28" fontSize="16" fill="#fff4ea">
                  z
                </text>
              )}
              {hearts && (
                <text x="90" y="24" fontSize="18" fill={BLUSH}>
                  ♥
                </text>
              )}
            </svg>
          </div>
        </button>
        {mood === 'run' ? (
          <span className="bcat-mouth-flower" data-testid="cat-flower">
            <CursorFlower lookIndex={activeLookIndex} color={flowerColor} className="h-full w-full" />
          </span>
        ) : null}
        <button type="button" className="bcat-hide" aria-label="Hide the cat" onClick={() => setHidden(true)}>
          ✕
        </button>
      </div>
    </div>
  );
}
