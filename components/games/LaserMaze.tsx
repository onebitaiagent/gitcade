'use client';

import { useMemo, useState } from 'react';
import type { Cabinet } from '@/lib/types';
import { useSessionStats } from '@/lib/demo';
import { SessionBadge } from './DiceOfDoom';

type Phase = 'idle' | 'playing' | 'won' | 'lost';
type Cell = 'open' | 'wall';

const COLS = 7;
const ROWS = 5;
const START = { x: 0, y: 0 };
const EXIT = { x: COLS - 1, y: ROWS - 1 };

const LINES = {
  idle: [
    'a new architect of regret arrives.',
    'I apologize in advance.',
    'the walls remember.',
  ],
  move: [
    'the corridor remembers your step.',
    'one wall, sincerely.',
    'apologies — it had to go somewhere.',
    'I do not enjoy this. I do it anyway.',
    'the geometry rearranges itself politely.',
  ],
  won: [
    'congratulations. statistically improbable.',
    'an oversight in my walling. it will not recur.',
    'you escaped. I will rebuild the maze.',
  ],
  lost: [
    'you are now a permanent fixture.',
    'the maze has accepted you.',
    'I am deeply sorry. truly. but. boxed in.',
  ],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function makeGrid(): Cell[][] {
  return Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => 'open' as Cell),
  );
}

function neighbors(x: number, y: number) {
  return [
    { x: x + 1, y },
    { x: x - 1, y },
    { x, y: y + 1 },
    { x, y: y - 1 },
  ].filter((n) => n.x >= 0 && n.x < COLS && n.y >= 0 && n.y < ROWS);
}

function openCells(grid: Cell[][], exclude: { x: number; y: number }[]) {
  const out: { x: number; y: number }[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (grid[y][x] === 'open' && !exclude.some((e) => e.x === x && e.y === y)) {
        out.push({ x, y });
      }
    }
  }
  return out;
}

export function LaserMaze({ cabinet }: { cabinet: Cabinet }) {
  const { stats, hydrated, recordWin, recordLoss } = useSessionStats(cabinet.slug);

  const [phase, setPhase] = useState<Phase>('idle');
  const [grid, setGrid] = useState<Cell[][]>(makeGrid);
  const [pos, setPos] = useState(START);
  const [moves, setMoves] = useState(0);
  const [line, setLine] = useState<string>(LINES.idle[0]);

  function start() {
    setGrid(makeGrid());
    setPos(START);
    setMoves(0);
    setPhase('playing');
    setLine(pick(LINES.idle));
  }

  function tryMove(nx: number, ny: number) {
    if (phase !== 'playing') return;
    if (grid[ny][nx] === 'wall') return;
    const isAdjacent =
      (Math.abs(nx - pos.x) === 1 && ny === pos.y) ||
      (Math.abs(ny - pos.y) === 1 && nx === pos.x);
    if (!isAdjacent) return;

    const next = { x: nx, y: ny };
    const movedCount = moves + 1;
    setPos(next);
    setMoves(movedCount);

    if (next.x === EXIT.x && next.y === EXIT.y) {
      // Lower moves = better. record best as a "fewest-moves" proxy.
      recordWin(movedCount);
      setLine(pick(LINES.won));
      setPhase('won');
      return;
    }

    const candidates = openCells(grid, [next, EXIT]);
    const newGrid = grid.map((row) => row.slice());
    if (candidates.length > 0) {
      const target = pick(candidates);
      newGrid[target.y][target.x] = 'wall';
    }
    setGrid(newGrid);
    setLine(pick(LINES.move));

    const openNeighbors = neighbors(next.x, next.y).filter(
      (n) => newGrid[n.y][n.x] === 'open',
    );
    if (openNeighbors.length === 0) {
      recordLoss(movedCount);
      setLine(pick(LINES.lost));
      setPhase('lost');
    }
  }

  const banner =
    phase === 'won'
      ? { text: `▲ ESCAPED  ${moves} moves`, cls: 'text-phos glow-phos' }
      : phase === 'lost'
      ? { text: `▼ BOXED IN`, cls: 'text-alert' }
      : null;

  const adjacentSet = useMemo(() => {
    const s = new Set<string>();
    if (phase === 'playing') {
      neighbors(pos.x, pos.y).forEach((n) => {
        if (grid[n.y][n.x] === 'open') s.add(`${n.x},${n.y}`);
      });
    }
    return s;
  }, [phase, pos, grid]);

  return (
    <div className="flex h-full w-full flex-col gap-2 p-3 font-mono text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-phos">{'>'} WARDEN</p>
          <p className="mt-0.5 truncate text-dim">&quot;{line}&quot;</p>
        </div>
        <SessionBadge stats={stats} hydrated={hydrated} bestLabel="moves" />
      </div>

      <div className="flex flex-1 items-center justify-center">
        <div
          className="grid gap-0.5 border border-dim/40 bg-void p-1"
          style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
        >
          {Array.from({ length: ROWS }).flatMap((_, y) =>
            Array.from({ length: COLS }).map((__, x) => {
              const isPlayer = pos.x === x && pos.y === y;
              const isExit = EXIT.x === x && EXIT.y === y;
              const cell = grid[y][x];
              const isAdj = adjacentSet.has(`${x},${y}`);
              const base = 'aspect-square w-7 sm:w-8 text-center leading-[1.75rem] sm:leading-[2rem] border';
              const cls = isPlayer
                ? 'bg-phos text-void border-phos shadow-phos'
                : isExit
                ? 'border-coin text-coin glow-coin' + (cell === 'wall' ? '' : ' bg-inset')
                : cell === 'wall'
                ? 'bg-dim/30 border-dim/30 text-dim/40'
                : isAdj
                ? 'border-phos/50 text-phos/70 bg-inset hover:bg-phos/20 cursor-pointer'
                : 'border-dim/20 text-dim/30 bg-inset';
              const sym = isPlayer ? '█' : isExit ? '▶' : cell === 'wall' ? '▓' : isAdj ? '·' : '·';
              return (
                <button
                  key={`${x},${y}`}
                  onClick={() => tryMove(x, y)}
                  disabled={!isAdj || phase !== 'playing'}
                  className={`${base} ${cls}`}
                  aria-label={`cell ${x},${y}`}
                >
                  {sym}
                </button>
              );
            }),
          )}
        </div>
      </div>

      {banner && <p className={`text-center ${banner.cls}`}>{banner.text}</p>}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-dim/30 pt-2">
        {phase === 'idle' && (
          <button
            onClick={start}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void hover:shadow-phos"
          >
            [ enter maze ]
          </button>
        )}
        {phase === 'playing' && (
          <span className="text-dim">[ click an adjacent cell ]</span>
        )}
        {(phase === 'won' || phase === 'lost') && (
          <button
            onClick={start}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void"
          >
            [ run again ]
          </button>
        )}
      </div>
    </div>
  );
}
