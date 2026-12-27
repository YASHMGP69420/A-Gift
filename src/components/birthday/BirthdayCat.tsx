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

const FUR = '#f6e3cf';
const BLUSH = '#eaa0ae';
const INK = '#3b1f2b';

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
              <ellipse cx="60" cy="104" rx="48" ry="8" fill="#6d2f4a" />
              <g className="bcat-breathe">
                <path className="bcat-tail" d="M88 96c18 2 24-14 16-24" fill="none" stroke={FUR} strokeWidth="10" strokeLinecap="round" />
                <ellipse cx="60" cy="84" rx="32" ry="21" fill={FUR} />
                <path d="M32 40 34 12l20 16zM88 40 86 12 66 28z" fill={FUR} />
                <path d="M37 32l1-12 9 8zM83 32l-1-12-9 8z" fill={BLUSH} />
                <circle cx="60" cy="50" r="29" fill={FUR} />
                <path d="M60 3 51 24h18z" fill={BLUSH} />
                <circle cx="60" cy="3" r="3.5" fill="#fff" />
                <circle cx="40" cy="59" r="5" fill={BLUSH} opacity="0.6" />
                <circle cx="80" cy="59" r="5" fill={BLUSH} opacity="0.6" />
                {asleep || happy || mood === 'offended' ? (
                  <path d="M43 50q6 5 12 0M65 50q6 5 12 0" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
                ) : (
                  <g fill={INK}>
                    <circle cx={49 + eyes.x} cy={50 + eyes.y} r="4.5" />
                    <circle cx={71 + eyes.x} cy={50 + eyes.y} r="4.5" />
                  </g>
                )}
                <path d="M57 58h6l-3 4z" fill={BLUSH} />
                <path d="M54 65q3 3 6 0 3 3 6 0" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
                <path d="M36 56l-16-3M36 62l-15 3M84 56l16-3M84 62l15 3" stroke={FUR} strokeWidth="1.4" />
                <ellipse className="bcat-paw" cx="46" cy="99" rx="9" ry="7" fill="#fff4ea" />
                <ellipse cx="74" cy="99" rx="9" ry="7" fill="#fff4ea" />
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
