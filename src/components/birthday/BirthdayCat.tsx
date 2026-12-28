import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';
import {
  BELLY_MESSAGE,
  BOOP_MESSAGE,
  BOOP_PX,
  BOOP_STILL_MS,
  CELEBRATE_MESSAGE,
  CHOMP_MESSAGE,
  GIFT_MESSAGE,
  HOLD_BELLY_MS,
  MESSAGES,
  NEAR_PX,
  NO_STEAL_SELECTOR,
  PAW_PX,
  REGULAR_IDLE_CHATTER,
  REGULAR_MESSAGES,
  REGULAR_SECTION_NOTES,
  SLOW_CURSOR_SPEED,
  SULK_MS,
  SULK_MESSAGE,
  SULK_TAPS,
  SULK_WINDOW_MS,
  WIGGLE_FLIPS,
  WIGGLE_WINDOW_MS,
  WALLCLIMB_CHANCE,
  canSteal,
  clampFollowOffset,
  eyeOffset,
  isBirthdayDay,
  msUntilNextMidnight,
  nextIdleChainStep,
  pickNextIdle,
  pickPersonality,
  pickWanderX,
  poseForMood,
  wallClimbHeightPx,
  wanderDurationMs,
  wanderIntervalMs,
  type CatMood,
  type CatPersonality,
  type IdleMood,
} from '../../services/catBehaviour';
import { CursorFlower } from '../chrome/CursorFlower';
import './BirthdayCat.css';
import {
  CAT_COATS,
  PixelAlert,
  PixelAnger,
  PixelCat,
  PixelConfetti,
  PixelHeart,
  PixelSparkle,
  PixelZzz,
  type CatCoat,
} from './PixelCat';

const BLUSH = '#f4a9c4';

function PixelGift() {
  return (
    <svg viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true" className="h-full w-full">
      <rect x="2" y="4" width="8" height="7" fill="#121016" />
      <rect x="3" y="5" width="6" height="5" fill="#f472b6" />
      <rect x="1" y="3" width="10" height="2" fill="#121016" />
      <rect x="2" y="4" width="8" height="1" fill="#f9a8d4" />
      <rect x="5" y="3" width="2" height="8" fill="#fef08a" />
      <rect x="4" y="1" width="2" height="2" fill="#fef08a" />
      <rect x="6" y="1" width="2" height="2" fill="#fef08a" />
    </svg>
  );
}

export function BirthdayCat({ mode = 'birthday' }: { mode?: 'birthday' | 'regular' } = {}) {
  const isBirthday = mode === 'birthday';
  const { activeLook, activeLookIndex, prefersReducedMotion } = useTheme();
  const [mood, setMood] = useState<CatMood>('nap');
  const [personality, setPersonality] = useState<CatPersonality>(() => pickPersonality());
  const [coatIndex] = useState(() => {
    const roll = Math.random();
    return roll < 0.6 ? 0 : roll < 0.8 ? 1 : 2;
  });
  const [frame, setFrame] = useState(0);
  const [blink, setBlink] = useState(false);
  const [eyes, setEyes] = useState({ x: 0, y: 0 });
  const [leg, setLeg] = useState<'out' | 'back'>('out');
  const [followX, setFollowX] = useState(0);
  const [followDurationMs, setFollowDurationMs] = useState(520);
  const [strolling, setStrolling] = useState(false);
  const [climbY, setClimbY] = useState(0);
  const [climbDurMs, setClimbDurMs] = useState(1400);
  const [wallSide, setWallSide] = useState<'none' | 'left' | 'right'>('none');
  const [message, setMessage] = useState('');
  const [hearts, setHearts] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [stealPhase, setStealPhase] = useState<'none' | 'sprint' | 'gone'>('none');
  const [hasFlower, setHasFlower] = useState(false);
  const [entry, setEntry] = useState<'off' | 'in' | 'out' | 'ready'>(() =>
    typeof document !== 'undefined' && document.getElementById('hero') ? 'off' : 'ready',
  );
  const [showGift, setShowGift] = useState(() => isBirthdayDay());

  const bodyRef = useRef<HTMLButtonElement | null>(null);
  const moodRef = useRef<CatMood>(mood);
  const personalityRef = useRef<CatPersonality>(personality);
  const entryRef = useRef<'off' | 'in' | 'out' | 'ready'>(entry);
  const stealPhaseRef = useRef<'none' | 'sprint' | 'gone'>('none');
  const wishActiveRef = useRef(false);
  const seenSectionsRef = useRef<Set<string>>(new Set());
  const followXRef = useRef(0);
  const entryTimerRef = useRef(0);
  const lastIdleRef = useRef<IdleMood>('nap');
  const timers = useRef<number[]>([]);
  const near = useRef(false);
  const lastSteal = useRef(-Infinity);
  const petDistance = useRef(0);
  const lastPoint = useRef<{ x: number; y: number; t: number } | null>(null);
  const lastDirRef = useRef(0);
  const flipTimesRef = useRef<number[]>([]);
  const messageIndex = useRef(0);
  const chatterIndexRef = useRef(0);
  const messageRef = useRef(message);
  const tapTimes = useRef<number[]>([]);
  const holdTimer = useRef(0);
  const didHoldRef = useRef(false);
  const boopTimer = useRef(0);
  const celebratedRef = useRef(false);

  const coat: CatCoat = CAT_COATS[coatIndex] ?? 'white';
  personalityRef.current = personality;
  followXRef.current = followX;
  messageRef.current = message;

  const setSteal = (next: 'none' | 'sprint' | 'gone') => {
    stealPhaseRef.current = next;
    setStealPhase(next);
  };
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
      if (wishActiveRef.current) {
        const candleLit = Boolean(document.querySelector('#candle-surprise [data-lit="true"]'));
        change(candleLit ? 'candle-watch' : 'watch');
        return;
      }
      change(next);
    });
  };
  const dropCursor = () => {
    document.documentElement.classList.remove('cat-has-cursor');
    setHasFlower(false);
  };

  const reenterFromRight = (landingMood: CatMood = 'watch') => {
    setSteal('none');
    setFollowX(0);
    entryRef.current = 'off';
    setEntry('off');
    later(40, () => {
      setLeg('out');
      change('run');
      entryRef.current = 'in';
      setEntry('in');
      later(1250, () => {
        entryRef.current = 'ready';
        setEntry('ready');
        change(landingMood);
      });
    });
  };

  const steal = () => {
    if (wishActiveRef.current) return;
    clearTimers();
    setFollowX(0);
    lastSteal.current = Date.now();
    document.documentElement.classList.add('cat-has-cursor');
    setHasFlower(true);
    setMessage('');
    setHearts(false);
    // 1) Crouch -> 2) Chomp snap -> 3) Sprint ALL THE WAY off-screen LEFT with flower ->
    // 4) Gone -> 5) Cursor returns FIRST -> 6) Cat trots back from RIGHT empty-mouthed!
    change('pounce');
    later(240, () => {
      change('chomp');
      later(200, () => {
        setLeg('out');
        change('run');
        setSteal('sprint');
        later(1450, () => {
          setSteal('gone');
          later(1800, () => {
            dropCursor();
            later(650, () => {
              reenterFromRight('watch');
            });
          });
        });
      });
    });
  };

  // Midnight rollover so the 7 Jan gift appears live without refreshing.
  useEffect(() => {
    const id = window.setTimeout(() => {
      setShowGift(isBirthdayDay());
    }, msUntilNextMidnight());
    return () => window.clearTimeout(id);
  }, [showGift]);

  useEffect(() => {
    if (hidden || prefersReducedMotion) return undefined;
    const ms =
      mood === 'run' ? (strolling ? 210 : 140) : mood === 'chase-tail' ? 140 : 620;
    const interval = window.setInterval(() => setFrame((f) => f + 1), ms);
    return () => window.clearInterval(interval);
  }, [hidden, prefersReducedMotion, mood, strolling]);

  useEffect(() => {
    if (hidden) return undefined;
    let blinkTimeout = 0;
    const loop = window.setInterval(() => {
      setBlink(true);
      blinkTimeout = window.setTimeout(() => setBlink(false), 180);
    }, 4200);
    return () => {
      window.clearInterval(loop);
      window.clearTimeout(blinkTimeout);
    };
  }, [hidden]);

  // Walk in from off-screen right once past #hero, walk back out when returning to #hero.
  useEffect(() => {
    if (hidden) return undefined;
    const hero = document.getElementById('hero');
    if (!hero || typeof IntersectionObserver === 'undefined') {
      entryRef.current = 'ready';
      setEntry('ready');
      return undefined;
    }

    const LANDING_MOODS: IdleMood[] = ['nap', 'loaf', 'watch', 'groom'];

    const setEntryState = (next: 'off' | 'in' | 'out' | 'ready') => {
      entryRef.current = next;
      setEntry(next);
    };

    const onHeroChange = (heroVisible: boolean) => {
      window.clearTimeout(entryTimerRef.current);
      if (prefersReducedMotion) {
        if (heroVisible) {
          setEntryState('off');
        } else {
          const landing = LANDING_MOODS[Math.floor(Math.random() * LANDING_MOODS.length)] ?? 'nap';
          lastIdleRef.current = landing;
          change(landing);
          setEntryState('ready');
        }
        return;
      }

      if (heroVisible) {
        if (entryRef.current === 'ready' || entryRef.current === 'in' || stealPhaseRef.current !== 'none') {
          clearTimers();
          dropCursor();
          setSteal('none');
          setFollowX(0);
          setClimbY(0);
          setWallSide('none');
          setMessage('');
          setHearts(false);
          setLeg('back');
          change('run');
          setEntryState('out');
          entryTimerRef.current = window.setTimeout(() => {
            setEntryState('off');
          }, 1250);
        }
      } else if (entryRef.current === 'off' || entryRef.current === 'out') {
        clearTimers();
        dropCursor();
        setSteal('none');
        setFollowX(0);
        setClimbY(0);
        setWallSide('none');
        setMessage('');
        setHearts(false);
        setLeg('out');
        change('run');
        setEntryState('in');
        entryTimerRef.current = window.setTimeout(() => {
          const landing = LANDING_MOODS[Math.floor(Math.random() * LANDING_MOODS.length)] ?? 'nap';
          lastIdleRef.current = landing;
          change(landing);
          setEntryState('ready');
        }, 1250);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        onHeroChange(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.12 },
    );
    io.observe(hero);

    return () => {
      window.clearTimeout(entryTimerRef.current);
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden, prefersReducedMotion]);

  // Wish section awareness: stay quiet staring up at the lit candle, celebrate on blowout.
  useEffect(() => {
    if (hidden || typeof IntersectionObserver === 'undefined') return undefined;
    const wish = document.getElementById('candle-surprise');
    if (!wish) return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        wishActiveRef.current = visible;
        if (entryRef.current !== 'ready' || stealPhaseRef.current !== 'none') return;
        if (visible) {
          const candleLit = Boolean(wish.querySelector('[data-lit="true"]'));
          if (candleLit && moodRef.current !== 'celebrate') {
            clearTimers();
            setFollowX(0);
            setMessage('');
            setHearts(false);
            change('candle-watch');
          }
        } else if (moodRef.current === 'candle-watch') {
          change('watch');
        }
      },
      { threshold: 0.2 },
    );
    io.observe(wish);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden]);

  // Natural Oneko/Stardew idle chain weighted by personality (never repeats same mood twice).
  useEffect(() => {
    if (hidden || prefersReducedMotion) return undefined;
    const cycle = window.setInterval(() => {
      if (entryRef.current !== 'ready' || stealPhaseRef.current !== 'none') return;
      if (wishActiveRef.current) return;
      const m = moodRef.current;
      if (
        m !== 'nap' &&
        m !== 'loaf' &&
        m !== 'stretch' &&
        m !== 'yawn' &&
        m !== 'groom' &&
        m !== 'watch' &&
        m !== 'chase-tail'
      ) {
        return;
      }
      if (near.current) return;

      // Finish stretch with a cute yawn beat before settling.
      if (m === 'stretch') {
        change('yawn');
        later(1400, () => {
          lastIdleRef.current = 'loaf';
          change('loaf');
        });
        return;
      }

      const chainNext = Math.random() < 0.35 ? nextIdleChainStep(lastIdleRef.current) : null;
      const next = chainNext ?? pickNextIdle(lastIdleRef.current, Math.random(), personalityRef.current);
      lastIdleRef.current = next;
      change(next);
    }, 4_200);
    return () => window.clearInterval(cycle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden, prefersReducedMotion]);

  // Occasional calm stroll along the bottom viewport, avoiding stopping on top of the Dock.
  useEffect(() => {
    if (hidden || prefersReducedMotion) return undefined;
    let strollTimeout = 0;

    const schedule = () => {
      strollTimeout = window.setTimeout(() => {
        const m = moodRef.current;
        const canWander =
          entryRef.current === 'ready' &&
          stealPhaseRef.current === 'none' &&
          !wishActiveRef.current &&
          !near.current &&
          (m === 'nap' || m === 'loaf' || m === 'watch' || m === 'groom' || m === 'chase-tail');

        if (canWander && typeof window !== 'undefined') {
          const vw = window.innerWidth;
          const catWidth = bodyRef.current?.getBoundingClientRect().width || (vw >= 768 ? 112 : 88);
          const rightInset = vw >= 768 ? 22 : 10;
          const dock = document.querySelector<HTMLElement>('[data-testid="floating-dock"]');
          const dockRect = dock?.getBoundingClientRect();
          const currentX = followXRef.current;
          const targetX = pickWanderX({
            viewportWidth: vw,
            catWidth,
            rightInset,
            dockLeft: dockRect ? dockRect.left : undefined,
            dockRight: dockRect ? dockRect.right : undefined,
            currentX,
          });
          const dist = Math.abs(targetX - currentX);
          if (dist > 32) {
            const dur = wanderDurationMs(dist);
            clearTimers();
            setMessage('');
            setHearts(false);
            setClimbY(0);
            setWallSide('none');
            setFollowDurationMs(dur);
            setStrolling(true);
            setLeg(targetX < currentX ? 'out' : 'back');
            change('run');
            setFollowX(targetX);
            later(dur, () => {
              setStrolling(false);
              setFollowDurationMs(520);
              const atRightWall = targetX >= -8;
              const atLeftEdge = targetX <= -(vw - rightInset - catWidth - 24);
              const wantsClimb = (atRightWall || atLeftEdge) && Math.random() < WALLCLIMB_CHANCE;
              if (wantsClimb && !wishActiveRef.current && stealPhaseRef.current === 'none') {
                const climbPx = wallClimbHeightPx(window.innerHeight);
                const climbMs = 1500;
                const fallMs = 560;
                setWallSide(atRightWall ? 'right' : 'left');
                setClimbDurMs(climbMs);
                setClimbY(climbPx);
                change('wallclimb');
                later(climbMs + 700, () => {
                  setWallSide('none');
                  setClimbDurMs(fallMs);
                  setClimbY(0);
                  change('fall');
                  later(fallMs, () => {
                    change('land');
                    later(320, () => {
                      lastIdleRef.current = 'watch';
                      change('watch');
                    });
                  });
                });
                return;
              }
              const stopMood = pickNextIdle(lastIdleRef.current, Math.random(), personalityRef.current);
              lastIdleRef.current = stopMood;
              change(stopMood);
            });
          }
        }
        schedule();
      }, wanderIntervalMs(personalityRef.current));
    };

    schedule();
    return () => window.clearTimeout(strollTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden, prefersReducedMotion]);

  // Regular Mode: show a short note once per section as the visitor scrolls through.
  useEffect(() => {
    if (hidden || isBirthday || typeof IntersectionObserver === 'undefined') return undefined;
    const ids = Object.keys(REGULAR_SECTION_NOTES);
    const targets = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (targets.length === 0) return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = (entry.target as HTMLElement).id;
          if (seenSectionsRef.current.has(id)) continue;
          const note = REGULAR_SECTION_NOTES[id];
          if (!note) continue;
          seenSectionsRef.current.add(id);
          if (entryRef.current === 'off' || stealPhaseRef.current !== 'none') continue;
          setMessage(note);
          later(3_800, () => {
            setMessage((current) => (current === note ? '' : current));
          });
          break;
        }
      },
      { threshold: 0.35 },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden, isBirthday]);

  // Regular Mode: occasional unprompted chatter while idling or strolling.
  useEffect(() => {
    if (hidden || isBirthday || prefersReducedMotion) return undefined;
    let chatterTimeout = 0;

    const schedule = () => {
      const wait = 14_000 + Math.round(Math.random() * 8_000);
      chatterTimeout = window.setTimeout(() => {
        const m = moodRef.current;
        const canSpeak =
          entryRef.current === 'ready' &&
          stealPhaseRef.current === 'none' &&
          !messageRef.current &&
          (m === 'watch' || m === 'loaf' || m === 'groom' || m === 'run' || m === 'chase-tail');

        if (canSpeak) {
          const line =
            REGULAR_IDLE_CHATTER[chatterIndexRef.current++ % REGULAR_IDLE_CHATTER.length]!;
          setMessage(line);
          later(3_200, () => {
            setMessage((current) => (current === line ? '' : current));
          });
        }
        schedule();
      }, wait);
    };

    schedule();
    return () => window.clearTimeout(chatterTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden, isBirthday, prefersReducedMotion]);

  // Celebrate when the birthday candle is blown out.
  useEffect(() => {
    if (hidden || !isBirthday || typeof MutationObserver === 'undefined') return undefined;
    const check = () => {
      const wishReveal = document.querySelector('[data-testid="wish-reveal"]');
      if (wishReveal && !celebratedRef.current) {
        celebratedRef.current = true;
        if (!prefersReducedMotion) {
          clearTimers();
          setHearts(true);
          setMessage(CELEBRATE_MESSAGE);
          change('celebrate');
          settle(2800, 'watch');
        }
      }
      if (!wishReveal) {
        celebratedRef.current = false;
      }
    };
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden, isBirthday, prefersReducedMotion]);

  // Cursor + touch tracking.
  useEffect(() => {
    if (hidden || prefersReducedMotion) return undefined;

    const onMove = (event: PointerEvent) => {
      const rect = bodyRef.current?.getBoundingClientRect();
      if (!rect || event.pointerType === 'touch') return;
      if (document.documentElement.classList.contains('cat-has-cursor')) return;
      if (entryRef.current !== 'ready' || stealPhaseRef.current !== 'none') return;

      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const distance = Math.hypot(dx, dy);
      const overCat = Math.abs(dx) < rect.width / 2 && Math.abs(dy) < rect.height / 2;
      const now = Date.now();
      const prev = lastPoint.current;
      lastPoint.current = { x: event.clientX, y: event.clientY, t: now };

      if (moodRef.current === 'offended' || moodRef.current === 'celebrate') return;
      if (wishActiveRef.current) {
        // Stay calm and quiet in the wish section — only softly track eyes.
        if (distance < NEAR_PX) setEyes(eyeOffset(dx, dy));
        return;
      }
      // Gently glance toward the cursor from anywhere on screen while strolling or awake.
      if (moodRef.current !== 'nap' && moodRef.current !== 'loaf') {
        setEyes(eyeOffset(dx, dy));
      }

      window.clearTimeout(boopTimer.current);
      if (distance < BOOP_PX && !overCat) {
        boopTimer.current = window.setTimeout(() => {
          if (moodRef.current === 'watch' || moodRef.current === 'paw') {
            // Stationary cursor near the cat -> playful pounce & chomp!
            clearTimers();
            change('pounce');
            later(260, () => {
              setMessage(CHOMP_MESSAGE);
              change('chomp');
              later(360, () => {
                setMessage('');
                change('watch');
              });
            });
          }
        }, BOOP_STILL_MS);
      }

      if (overCat) {
        if (prev) {
          petDistance.current += Math.hypot(event.clientX - prev.x, event.clientY - prev.y);
        }
        if (petDistance.current > 150 && moodRef.current !== 'purr') {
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
          flipTimesRef.current = [];
          lastDirRef.current = 0;
          clearTimers();
          setMessage('');
          setHearts(false);
          // Moves away -> trot a bounded step toward cursor X, pause curiously, then stroll home!
          const targetOffset = clampFollowOffset(dx * 0.45);
          if (targetOffset < -18) {
            setLeg('out');
            change('run');
            setFollowX(targetOffset);
            later(520, () => {
              change('watch');
              later(1100, () => {
                setLeg('back');
                change('run');
                setFollowX(0);
                later(520, () => {
                  setLeg('out');
                  change('watch');
                  settle(1800, 'nap');
                });
              });
            });
          } else {
            change('watch');
            settle(2200, 'nap');
          }
        }
        return;
      }

      setEyes(eyeOffset(dx, dy));

      // Detect back-and-forth horizontal wiggle -> pounce!
      if (prev && now - prev.t > 0) {
        const vx = event.clientX - prev.x;
        const speed = Math.hypot(vx, event.clientY - prev.y) / (now - prev.t);
        if (Math.abs(vx) > 6) {
          const dir = vx > 0 ? 1 : -1;
          if (lastDirRef.current !== 0 && dir !== lastDirRef.current) {
            flipTimesRef.current = flipTimesRef.current.filter((t) => now - t < WIGGLE_WINDOW_MS);
            flipTimesRef.current.push(now);
          }
          lastDirRef.current = dir;
        }

        if (
          (flipTimesRef.current.length >= WIGGLE_FLIPS || (speed > 2.6 && distance < PAW_PX + 20)) &&
          (moodRef.current === 'watch' || moodRef.current === 'paw')
        ) {
          flipTimesRef.current = [];
          clearTimers();
          change('pounce');
          later(700, () => change('watch'));
          return;
        }

        if (moodRef.current === 'watch' || moodRef.current === 'paw') {
          const next = distance < PAW_PX && speed < SLOW_CURSOR_SPEED ? 'paw' : 'watch';
          if (next !== moodRef.current) change(next);
        }
      }

      if (!near.current) {
        near.current = true;
        const wasAsleep = moodRef.current === 'nap' || moodRef.current === 'loaf';
        clearTimers();
        const overControl = Boolean(
          (event.target as Element | null)?.closest?.(NO_STEAL_SELECTOR),
        );
        const hasCustomCursor = document.documentElement.classList.contains('has-custom-cursor');
        const wantsIt =
          hasCustomCursor &&
          canSteal({
            roll: Math.random(),
            now: Date.now(),
            lastStealAt: lastSteal.current,
            overControl,
          });

        if (wasAsleep) {
          // Oneko wake-up beat: surprised `!` -> stretch -> yawn or watch/steal.
          change('alert');
          later(320, () => {
            change('stretch');
            later(950, () => (wantsIt ? steal() : change('watch')));
          });
        } else {
          change('watch');
          later(420, () => (wantsIt ? steal() : change('watch')));
        }
      }
    };

    const onBottomClick = (event: PointerEvent) => {
      if (entryRef.current !== 'ready' || stealPhaseRef.current !== 'none') return;
      if (document.documentElement.classList.contains('cat-has-cursor')) return;
      const target = event.target as Element | null;
      if (target?.closest?.(`${NO_STEAL_SELECTOR}, [data-cursor-ignore], [data-testid="floating-dock"]`)) {
        return;
      }
      const rect = bodyRef.current?.getBoundingClientRect();
      if (!rect) return;
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      if (Math.abs(dx) < rect.width / 2 && Math.abs(dy) < rect.height / 2) return;
      setEyes(eyeOffset(dx, dy));

      if (wishActiveRef.current || moodRef.current === 'offended' || moodRef.current === 'celebrate') {
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      if (event.clientY >= vh * 0.72) {
        const catWidth = rect.width || (vw >= 768 ? 112 : 88);
        const rightInset = vw >= 768 ? 22 : 10;
        const homeCenterX = vw - rightInset - catWidth / 2;
        const homeLeft = vw - rightInset - catWidth;
        const minOffset = Math.min(0, 12 - homeLeft);
        const targetX = Math.max(minOffset, Math.min(0, Math.round(event.clientX - homeCenterX)));
        const currentX = followXRef.current;
        const dist = Math.abs(targetX - currentX);
        if (dist > 18) {
          const dur = Math.min(2600, Math.max(480, Math.round((dist / 220) * 1000)));
          clearTimers();
          setClimbY(0);
          setWallSide('none');
          setMessage('');
          setHearts(false);
          setFollowDurationMs(dur);
          setStrolling(true);
          setLeg(targetX < currentX ? 'out' : 'back');
          change('run');
          setFollowX(targetX);
          later(dur, () => {
            setStrolling(false);
            setFollowDurationMs(520);
            lastIdleRef.current = 'watch';
            change('watch');
          });
          return;
        }
      }

      if (event.pointerType === 'touch') {
        clearTimers();
        change('watch');
        settle(2400, 'loaf');
      }
    };

    const giveBack = () => {
      if (!document.documentElement.classList.contains('cat-has-cursor')) return;
      clearTimers();
      dropCursor();
      if (stealPhaseRef.current !== 'none') {
        later(450, () => {
          reenterFromRight('watch');
        });
        return;
      }
      setMessage(SULK_MESSAGE);
      change('offended');
      settle(1600);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') giveBack();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onBottomClick, { passive: true });
    window.addEventListener('pointerdown', giveBack);
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(boopTimer.current);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onBottomClick);
      window.removeEventListener('pointerdown', giveBack);
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hidden, prefersReducedMotion]);

  useEffect(
    () => () => {
      window.clearTimeout(holdTimer.current);
      window.clearTimeout(boopTimer.current);
      clearTimers();
      dropCursor();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  if (hidden) {
    return (
      <button
        type="button"
        data-cursor-ignore=""
        className="bcat-restore"
        aria-label="Show the cat"
        title="Show the cat"
        onClick={() => setHidden(false)}
      >
        🐾
      </button>
    );
  }

  const pet = () => {
    // Prevent trailing click after a belly-rub hold from overwriting `belly` with `purr`.
    if (didHoldRef.current) {
      didHoldRef.current = false;
      return;
    }
    const now = Date.now();
    tapTimes.current = tapTimes.current.filter((t) => now - t < SULK_WINDOW_MS);
    tapTimes.current.push(now);

    if (tapTimes.current.length >= SULK_TAPS && !prefersReducedMotion) {
      tapTimes.current = [];
      clearTimers();
      setPersonality('grumpy');
      setHearts(false);
      setMessage(SULK_MESSAGE);
      change('offended');
      settle(SULK_MS);
      return;
    }

    clearTimers();
    const pool = isBirthday ? MESSAGES : REGULAR_MESSAGES;
    setMessage(pool[messageIndex.current++ % pool.length]!);
    setHearts(true);
    change('purr');
    settle(2600);
  };

  const startHold = () => {
    didHoldRef.current = false;
    if (prefersReducedMotion) return;
    window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => {
      didHoldRef.current = true;
      clearTimers();
      setHearts(true);
      setMessage(BELLY_MESSAGE);
      change('belly');
      settle(2400, 'watch');
    }, HOLD_BELLY_MS);
  };

  const endHold = () => {
    window.clearTimeout(holdTimer.current);
  };

  const asleep = mood === 'nap';
  const happy = mood === 'purr' || mood === 'belly';
  const pose = prefersReducedMotion ? 'sit' : poseForMood(mood);
  const flowerColor = activeLook?.palette.accentPrimary ?? BLUSH;
  const flowerTop = frame % 2 === 1 ? '44%' : '42%';

  const side =
    typeof window !== 'undefined' && followX < -(window.innerWidth * 0.45) ? 'left' : 'right';

  return (
    <div
      className="bcat"
      data-testid="birthday-cat"
      data-cursor-ignore=""
      data-mode={mode}
      data-mood={mood}
      data-personality={personality}
      data-leg={leg}
      data-coat={coat}
      data-entry={entry}
      data-steal={stealPhase}
      data-side={side}
      data-wall={wallSide}
    >
      <div className="bcat-mover">
        <div
          className="bcat-follow"
          style={{
            transform: `translateX(${followX}px)`,
            transitionDuration: `${followDurationMs}ms`,
          }}
        >
          <div
            className="bcat-climb"
            style={{
              transform: `translateY(${-climbY}px)`,
              transitionDuration: `${climbDurMs}ms`,
            }}
          >
            {message && (
              <p className="bcat-bubble" role="status">
                {message}
              </p>
            )}

            {isBirthday && showGift && (
              <button
                type="button"
                className="bcat-gift"
                aria-label="Open birthday gift"
                onClick={() => {
                  clearTimers();
                  setHearts(true);
                  setMessage(GIFT_MESSAGE);
                  change('celebrate');
                  settle(3000, 'watch');
                }}
              >
                <PixelGift />
              </button>
            )}

            <button
              type="button"
              ref={bodyRef}
              className="bcat-body"
              aria-label="Pet the cat"
              onClick={pet}
              onPointerDown={startHold}
              onPointerUp={endHold}
              onPointerLeave={endHold}
              onPointerCancel={endHold}
            >
              <div className="bcat-face">
                <svg viewBox="0 0 132 120" aria-hidden="true">
                  <ellipse cx="56" cy="108" rx="34" ry="5" fill="rgba(0,0,0,0.45)" />
                  <g className="bcat-breathe">
                    <PixelCat
                      pose={pose}
                      frame={frame}
                      closed={blink || asleep || mood === 'loaf' || mood === 'offended'}
                      happy={happy || mood === 'celebrate'}
                      partyHat={isBirthday}
                      eyes={mood === 'candle-watch' ? { x: 0, y: -3 } : eyes}
                      coat={coat}
                    />
                  </g>
                  {asleep && !prefersReducedMotion && !wishActiveRef.current && <PixelZzz />}
                  {hearts && <PixelHeart />}
                  {(mood === 'pounce' || mood === 'alert') && !prefersReducedMotion && <PixelAlert />}
                  {mood === 'offended' && <PixelAnger />}
                  {(message === BOOP_MESSAGE || message === CHOMP_MESSAGE) && <PixelSparkle />}
                  {mood === 'celebrate' && !prefersReducedMotion && <PixelConfetti />}
                </svg>
              </div>
            </button>

            {hasFlower && stealPhase === 'sprint' && (
              <span className="bcat-mouth-flower" data-testid="cat-flower" style={{ top: flowerTop }}>
                <CursorFlower lookIndex={activeLookIndex} color={flowerColor} className="h-full w-full" />
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
