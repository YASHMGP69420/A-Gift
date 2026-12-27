/** Grid search that records the order cells are explored, for replaying. */
export const COLS = 12;
export const ROWS = 9;

export type Algorithm = 'bfs' | 'astar';

export interface SearchResult {
  /** Cells in the order they were expanded. */
  visited: number[];
  /** Start to goal inclusive; empty when the goal is walled off. */
  path: number[];
}

function neighbours(cell: number) {
  const x = cell % COLS;
  const y = Math.floor(cell / COLS);
  const out: number[] = [];
  if (x < COLS - 1) out.push(cell + 1);
  if (y < ROWS - 1) out.push(cell + COLS);
  if (x > 0) out.push(cell - 1);
  if (y > 0) out.push(cell - COLS);
  return out;
}

export function search(
  algorithm: Algorithm,
  start: number,
  goal: number,
  walls: ReadonlySet<number>,
): SearchResult {
  // Manhattan distance never overestimates on a four-way grid, so A* stays shortest.
  const estimate = (cell: number) =>
    algorithm === 'astar'
      ? Math.abs((cell % COLS) - (goal % COLS)) +
        Math.abs(Math.floor(cell / COLS) - Math.floor(goal / COLS))
      : 0;
  const cost = new Map([[start, 0]]);
  const parent = new Map<number, number>();
  const open = [start];
  const visited: number[] = [];
  const done = new Set<number>();

  while (open.length) {
    let best = 0;
    if (algorithm === 'astar') {
      const score = (c: number) => cost.get(c)! + estimate(c);
      for (let i = 1; i < open.length; i++) {
        const diff = score(open[i]!) - score(open[best]!);
        if (diff < 0 || (diff === 0 && estimate(open[i]!) < estimate(open[best]!))) best = i;
      }
    }
    const cell = open.splice(best, 1)[0]!;
    if (done.has(cell)) continue;
    done.add(cell);
    visited.push(cell);

    if (cell === goal) {
      const path = [cell];
      while (parent.has(path[0]!)) path.unshift(parent.get(path[0]!)!);
      return { visited, path };
    }

    for (const next of neighbours(cell)) {
      const nextCost = cost.get(cell)! + 1;
      if (walls.has(next) || nextCost >= (cost.get(next) ?? Infinity)) continue;
      cost.set(next, nextCost);
      parent.set(next, cell);
      open.push(next);
    }
  }
  return { visited, path: [] };
}
