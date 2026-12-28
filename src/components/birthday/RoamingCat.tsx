import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { awayDelay, nextState, pickSpot, type CatSpot, type RoamState } from '../../services/catRoaming';
import { CalicoCat } from './CalicoCat';
import './RoamingCat.css';

const WIDTH = 72;
const FLEE_MS = 700;
/** Places she can sit. Peeking is for photos. */
const SELECTOR = 'main h1, main h2, main h3, main p, main button, main a, main img';

type Spot = CatSpot & { element: Element; pose: 'sit' | 'peek' };

function isBusy() {
  const active = document.activeElement;
  return (
    Boolean(active?.matches('input, textarea, select')) ||
    Boolean(document.querySelector('[data-testid="mic-countdown"]'))
  );
}

/** Where the cat goes for a given element, or null if she wouldn't be fully on screen. */
function place(element: Element, pose: Spot['pose']) {
  const rect = element.getBoundingClientRect();
  const height = pose === 'peek' ? 36 : 68;
  const top = rect.top - height + 4;
  // Sit towards the right-hand end, so she doesn't cover the words.
  const left = rect.left + Math.max(0, rect.width - WIDTH - 8);
  if (rect.width < WIDTH || rect.height < 24) return null;
  if (top < 70 || rect.top > window.innerHeight - 90) return null;
  if (left < 0 || left + WIDTH > window.innerWidth) return null;
  return { top, left };
}

function findSpots(ids: WeakMap<Element, string>): Spot[] {
  return Array.from(document.querySelectorAll(SELECTOR)).map((element) => {
    if (!ids.has(element)) ids.set(element, `spot-${Math.random().toString(36).slice(2)}`);
    const pose = element.tagName === 'IMG' ? 'peek' : 'sit';
    const section = element.closest('section, footer');
    const style = window.getComputedStyle(element);
    return {
      id: ids.get(element)!,
      section: section?.id || section?.getAttribute('aria-label') || 'page',
      visible:
        style.visibility !== 'hidden' && style.opacity !== '0' && place(element, pose) !== null,
      element,
      pose,
    };
  });
}

export function RoamingCat() {
  const [state, setState] = useState<RoamState>('away');
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const spot = useRef<Spot | null>(null);
  const ids = useRef(new WeakMap<Element, string>());
  const lastNudge = useRef(0);

  // While away: wait, then look for somewhere to nap. Retry if nowhere suits.
  useEffect(() => {
    if (state !== 'away') return;
    let timer = 0;
    const appear = () => {
      const spots = findSpots(ids.current);
      const roll = Math.random();
      // With nowhere new on screen, going back to the last spot beats not coming back.
      const next = (pickSpot(spots, spot.current, roll, isBusy()) ??
        pickSpot(spots, null, roll, isBusy())) as Spot | null;
      const at = next && place(next.element, next.pose);
      if (!next || !at) {
        timer = window.setTimeout(appear, 2000);
        return;
      }
      spot.current = next;
      setPosition(at);
      setState((s) => nextState(s, 'appear'));
    };
    timer = window.setTimeout(appear, spot.current ? awayDelay(Math.random()) : 2500);
    return () => window.clearTimeout(timer);
  }, [state]);

  // Stay attached to her spot; slip away if it scrolls out of view.
  useEffect(() => {
    if (state === 'away' || state === 'flee') return;
    const follow = () => {
      const current = spot.current;
      const at = current && current.element.isConnected && place(current.element, current.pose);
      if (at) setPosition(at);
      else setState('away');
    };
    window.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow);
      window.removeEventListener('resize', follow);
    };
  }, [state]);

  useEffect(() => {
    if (state !== 'flee') return;
    const timer = window.setTimeout(() => setState((s) => nextState(s, 'fled')), FLEE_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  if (state === 'away') return null;

  const nudge = () => {
    // A hover followed at once by its click counts as one nudge.
    if (Date.now() - lastNudge.current < 400) return;
    lastNudge.current = Date.now();
    setState((s) => nextState(s, 'nudge'));
  };
  const flee =
    position.left > window.innerWidth / 2
      ? window.innerWidth - position.left + 20
      : -(position.left + WIDTH + 20);

  return (
    <button
      type="button"
      className="rcat"
      data-testid="roaming-cat"
      data-state={state}
      data-pose={spot.current?.pose}
      aria-label={state === 'nap' ? 'Wake the cat' : 'Catch the cat'}
      style={{ ...position, '--flee': `${flee}px` } as CSSProperties}
      onPointerEnter={(e) => e.pointerType === 'mouse' && nudge()}
      onClick={nudge}
    >
      {state !== 'nap' && <span className="rcat-say">{state === 'flee' ? 'Mrrp!' : 'Mrr?'}</span>}
      <svg viewBox="0 0 120 112" aria-hidden="true">
        <g className="rcat-body">
          <CalicoCat closed={state === 'nap'} eyes={{ x: 0, y: 0 }} />
        </g>
        {state === 'nap' && (
          <text className="rcat-z" x="100" y="24" fontSize="22" fill="#fff4ea">
            z
          </text>
        )}
      </svg>
    </button>
  );
}
