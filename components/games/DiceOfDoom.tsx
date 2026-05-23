'use client';

import { useEffect, useRef, useState } from 'react';
import type { Cabinet } from '@/lib/types';
import { useSessionStats } from '@/lib/demo';

type Phase = 'idle' | 'rolling' | 'settled';
type Result = 'win' | 'loss' | 'push';

const ROLL_DURATION_MS = 900;
const TICK_MS = 60;

const LINES = {
  idle: [
    'the bones await your wager.',
    'a curious challenger approaches.',
    'consult ORACLE-9. roll when ready.',
  ],
  rolling: [
    'the cosmos deliberates...',
    'reading the entrails of probability...',
    'I have foreseen this exact roll.',
    'the dice know what they have done.',
  ],
  win: [
    'a statistical anomaly. enjoy it.',
    'the bones lie today.',
    'your luck is borrowed. the universe will collect.',
    'fine. you won. this changes nothing.',
  ],
  loss: [
    'as foretold.',
    'the cosmos owes you nothing.',
    'this was visible from orbit.',
    'I would say I am sorry. I am not.',
  ],
  push: [
    'the universe is undecided.',
    'neither of us rolled hard enough.',
    'a tie. an insult to fate.',
  ],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function rollDie(): number {
  return 1 + Math.floor(Math.random() * 6);
}

const PIP_LAYOUTS: Record<number, string[]> = {
  1: ['       ', '   ●   ', '       '],
  2: [' ●     ', '       ', '     ● '],
  3: [' ●     ', '   ●   ', '     ● '],
  4: [' ●   ● ', '       ', ' ●   ● '],
  5: [' ●   ● ', '   ●   ', ' ●   ● '],
  6: [' ●   ● ', ' ●   ● ', ' ●   ● '],
};

function Die({ value, color }: { value: number; color: 'phos' | 'coin' }) {
  const layout = PIP_LAYOUTS[value] ?? PIP_LAYOUTS[1];
  const ringColor = color === 'phos' ? 'border-phos/60' : 'border-coin/60';
  const pipColor = color === 'phos' ? 'text-phos' : 'text-coin';
  return (
    <pre
      className={`inline-block border ${ringColor} bg-void px-2 py-1 font-mono text-sm leading-tight ${pipColor}`}
      aria-label={`die showing ${value}`}
    >
      {layout.join('\n')}
    </pre>
  );
}

export function DiceOfDoom({ cabinet }: { cabinet: Cabinet }) {
  const { stats, hydrated, recordWin, recordLoss } = useSessionStats(cabinet.slug);

  const [phase, setPhase] = useState<Phase>('idle');
  const [playerDice, setPlayerDice] = useState<[number, number]>([1, 1]);
  const [agentDice, setAgentDice] = useState<[number, number]>([1, 1]);
  const [result, setResult] = useState<Result | null>(null);
  const [agentLine, setAgentLine] = useState<string>(LINES.idle[0]);

  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tickRef.current != null) window.clearInterval(tickRef.current);
    };
  }, []);

  function roll() {
    if (phase === 'rolling') return;

    setPhase('rolling');
    setResult(null);
    setAgentLine(pick(LINES.rolling));

    tickRef.current = window.setInterval(() => {
      setPlayerDice([rollDie(), rollDie()]);
      setAgentDice([rollDie(), rollDie()]);
    }, TICK_MS);

    window.setTimeout(() => {
      if (tickRef.current != null) {
        window.clearInterval(tickRef.current);
        tickRef.current = null;
      }
      const p: [number, number] = [rollDie(), rollDie()];
      const a: [number, number] = [rollDie(), rollDie()];
      setPlayerDice(p);
      setAgentDice(a);

      const playerTotal = p[0] + p[1];
      const agentTotal = a[0] + a[1];
      let r: Result;
      if (playerTotal > agentTotal) r = 'win';
      else if (playerTotal < agentTotal) r = 'loss';
      else r = 'push';

      if (r === 'win') recordWin(playerTotal);
      else if (r === 'loss') recordLoss(playerTotal);

      setResult(r);
      setAgentLine(pick(LINES[r]));
      setPhase('settled');
    }, ROLL_DURATION_MS);
  }

  function rollAgain() {
    setPhase('idle');
    setResult(null);
    setAgentLine(pick(LINES.idle));
  }

  const playerTotal = playerDice[0] + playerDice[1];
  const agentTotal = agentDice[0] + agentDice[1];

  const resultBanner =
    result === 'win'
      ? { text: '▲ WIN', cls: 'text-phos glow-phos' }
      : result === 'loss'
      ? { text: '▼ LOSS', cls: 'text-alert' }
      : result === 'push'
      ? { text: '─ PUSH ─', cls: 'text-dim' }
      : null;

  return (
    <div className="flex h-full w-full flex-col gap-3 p-4 font-mono text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-phos">{'>'} ORACLE-9</p>
          <p className="mt-0.5 truncate text-dim">&quot;{agentLine}&quot;</p>
        </div>
        <SessionBadge stats={stats} hydrated={hydrated} bestLabel="best total" />
      </div>

      <div className="flex flex-1 items-center justify-center gap-6 sm:gap-10">
        <div className="text-center">
          <p className="mb-1 text-dim">ORACLE-9</p>
          <div className="flex gap-2">
            <Die value={agentDice[0]} color="coin" />
            <Die value={agentDice[1]} color="coin" />
          </div>
          <p className="mt-1 text-coin">total {agentTotal}</p>
        </div>

        <div className="text-center">
          {resultBanner ? (
            <p className={`text-lg ${resultBanner.cls}`}>{resultBanner.text}</p>
          ) : phase === 'rolling' ? (
            <p className="text-phos animate-pulse">rolling...</p>
          ) : (
            <p className="text-dim">vs</p>
          )}
        </div>

        <div className="text-center">
          <p className="mb-1 text-dim">YOU</p>
          <div className="flex gap-2">
            <Die value={playerDice[0]} color="phos" />
            <Die value={playerDice[1]} color="phos" />
          </div>
          <p className="mt-1 text-phos">total {playerTotal}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-dim/30 pt-3">
        {phase === 'settled' ? (
          <button
            onClick={rollAgain}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void"
          >
            [ roll again ]
          </button>
        ) : phase === 'rolling' ? (
          <button disabled className="border border-dim px-3 py-1.5 text-dim">
            [ rolling... ]
          </button>
        ) : (
          <button
            onClick={roll}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void hover:shadow-phos"
          >
            [ roll ]
          </button>
        )}
      </div>
    </div>
  );
}

export function SessionBadge({
  stats,
  hydrated,
  bestLabel,
}: {
  stats: { wins: number; losses: number; best: number };
  hydrated: boolean;
  bestLabel?: string;
}) {
  if (!hydrated) {
    return <div className="shrink-0 text-right text-dim">···</div>;
  }
  return (
    <div className="shrink-0 text-right">
      <p className="text-dim">session</p>
      <p>
        <span className="text-phos">{stats.wins}W</span>
        <span className="mx-1 text-dim">·</span>
        <span className="text-alert">{stats.losses}L</span>
      </p>
      {bestLabel && stats.best > 0 && (
        <p className="text-[10px] text-coin">
          {bestLabel} {stats.best}
        </p>
      )}
    </div>
  );
}
