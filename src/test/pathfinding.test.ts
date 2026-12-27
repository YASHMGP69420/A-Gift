import { describe, expect, it } from 'vitest';
import { COLS, ROWS, generateRandomWalls, search } from '../services/pathfinding';

const start = 4 * COLS + 1;
const goal = 4 * COLS + 10;

describe('search', () => {
  it('both find a shortest route, and A* explores less', () => {
    const walls = new Set([1, 2, 3, 4, 5, 6].map((y) => y * COLS + 6));
    const bfs = search('bfs', start, goal, walls);
    const astar = search('astar', start, goal, walls);
    expect(astar.path).toHaveLength(bfs.path.length);
    expect(astar.visited.length).toBeLessThan(bfs.visited.length);
    expect(astar.path.some((c) => walls.has(c))).toBe(false);
  });

  it('returns no route when the goal is walled off', () => {
    const walls = new Set(Array.from({ length: ROWS }, (_, y) => y * COLS + 6));
    expect(search('astar', start, goal, walls).path).toEqual([]);
  });

  it('generateRandomWalls keeps endpoints open and always produces a solvable board', () => {
    const walls = generateRandomWalls(start, goal);
    expect(walls.has(start)).toBe(false);
    expect(walls.has(goal)).toBe(false);
    expect(search('bfs', start, goal, walls).path.length).toBeGreaterThan(0);
  });
});
