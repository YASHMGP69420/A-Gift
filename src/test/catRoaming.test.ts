import { describe, expect, it } from 'vitest';
import { awayDelay, nextState, pickSpot, type CatSpot } from '../services/catRoaming';

const spot = (id: string, section: string, visible = true): CatSpot => ({ id, section, visible });

describe('catRoaming', () => {
  it('comes back after 5 to 10 seconds', () => {
    expect(awayDelay(0)).toBe(5000);
    expect(awayDelay(1)).toBe(10000);
  });

  it('naps, stretches, then flees', () => {
    expect(nextState('nap', 'nudge')).toBe('stretch');
    expect(nextState('stretch', 'nudge')).toBe('flee');
    expect(nextState('flee', 'nudge')).toBe('flee');
    expect(nextState('flee', 'fled')).toBe('away');
  });

  it('moves to another visible section and stays away when busy', () => {
    const spots = [spot('a', 'hero'), spot('b', 'hero'), spot('c', 'wish'), spot('d', 'work', false)];
    expect(pickSpot(spots, spots[0]!, 0)?.id).toBe('c');
    expect(pickSpot([spots[0]!], spots[0]!, 0)).toBeNull();
    expect(pickSpot(spots, null, 0.5, true)).toBeNull();
  });
});
