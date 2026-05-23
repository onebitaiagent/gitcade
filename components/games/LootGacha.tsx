'use client';

import { useRef, useState } from 'react';
import type { Cabinet } from '@/lib/types';
import { useSessionStats } from '@/lib/demo';
import { SessionBadge } from './DiceOfDoom';

type Phase = 'idle' | 'pulling' | 'revealed';
type Tier = 'junk' | 'common' | 'rare' | 'epic' | 'legendary';

interface TierDef {
  tier: Tier;
  weight: number;
  rank: number; // 1..5, recorded as "best"
  label: string;
  color: 'dim' | 'phos' | 'coin' | 'alert';
  loot: string;
}

const TIERS: TierDef[] = [
  { tier: 'junk',      weight: 50, rank: 1, label: 'JUNK',      color: 'dim',   loot: 'a fistful of dust' },
  { tier: 'common',    weight: 30, rank: 2, label: 'COMMON',    color: 'phos',  loot: 'standard issue glow' },
  { tier: 'rare',      weight: 12, rank: 3, label: 'RARE',      color: 'coin',  loot: 'a humming relic' },
  { tier: 'epic',      weight: 6,  rank: 4, label: 'EPIC',      color: 'coin',  loot: 'an unstable shard' },
  { tier: 'legendary', weight: 2,  rank: 5, label: 'LEGENDARY', color: 'alert', loot: 'something forbidden' },
];

const REACTIONS: Record<Tier, string[]> = {
  junk: [
    'dust. as expected. as always.',
    'I have appraised better trash.',
    'a magnificent nothing. truly.',
  ],
  common: [
    'a thing. it exists.',
    'commonplace. but legitimate.',
    'fine. you may keep it.',
  ],
  rare: [
    'a rare item. how... irregular.',
    'this one will fetch a price.',
    'I am almost moved. almost.',
  ],
  epic: [
    'an epic. on a Wednesday. preposterous.',
    'this is the part where I am impressed.',
    'I am revising my notes.',
  ],
  legendary: [
    'I have not seen one of these in years.',
    'legendary. you have inconvenienced me.',
    'the records will mention this.',
  ],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function rollTier(): TierDef {
  const r = Math.random() * 100;
  let acc = 0;
  for (const t of TIERS) {
    acc += t.weight;
    if (r < acc) return t;
  }
  return TIERS[0];
}

const NUM_CRATES = 5;
const PULL_DURATION_MS = 1100;

export function LootGacha({ cabinet }: { cabinet: Cabinet }) {
  const { stats, hydrated, recordWin, recordLoss } = useSessionStats(cabinet.slug);

  const [phase, setPhase] = useState<Phase>('idle');
  const [openedIdx, setOpenedIdx] = useState<number | null>(null);
  const [tier, setTier] = useState<TierDef | null>(null);
  const [line, setLine] = useState<string>('inspect at your own risk.');

  const timeoutRef = useRef<number | null>(null);

  function pull() {
    setPhase('pulling');
    setTier(null);
    setOpenedIdx(null);
    setLine('the crates protest. for show.');

    timeoutRef.current = window.setTimeout(() => {
      const result = rollTier();
      const idx = Math.floor(Math.random() * NUM_CRATES);
      setTier(result);
      setOpenedIdx(idx);
      setLine(pick(REACTIONS[result.tier]));
      // anything above junk counts as a "win"
      if (result.rank >= 2) recordWin(result.rank);
      else recordLoss(result.rank);
      setPhase('revealed');
    }, PULL_DURATION_MS);
  }

  const tierTextClass = (c: TierDef['color']) =>
    c === 'phos'
      ? 'text-phos glow-phos'
      : c === 'coin'
      ? 'text-coin glow-coin'
      : c === 'alert'
      ? 'text-alert'
      : 'text-dim';

  return (
    <div className="flex h-full w-full flex-col gap-3 p-4 font-mono text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-phos">{'>'} APPRAISER</p>
          <p className="mt-0.5 truncate text-dim">&quot;{line}&quot;</p>
        </div>
        <SessionBadge stats={stats} hydrated={hydrated} bestLabel="top tier" />
      </div>

      <div className="flex flex-1 items-center justify-center">
        <div className="flex items-end gap-3 sm:gap-4">
          {Array.from({ length: NUM_CRATES }).map((_, i) => {
            const isOpen = openedIdx === i && phase === 'revealed';
            const isShaking = phase === 'pulling';
            const tierCls = tier ? tierTextClass(tier.color) : 'text-dim';
            return (
              <div key={i} className="flex w-14 flex-col items-center sm:w-16">
                <pre
                  className={`text-center text-[10px] leading-tight ${
                    isOpen ? tierCls : 'text-dim'
                  } ${isShaking ? 'animate-pulse' : ''}`}
                  style={isShaking ? { animation: 'jiggle 0.18s steps(2) infinite alternate' } : undefined}
                >
                  {isOpen
                    ? '┌─────┐\n│ ★   │\n│  ★  │\n│   ★ │\n└─ ─ ─┘'
                    : '┌─────┐\n│▓▓▓▓▓│\n│▓ ▓ ▓│\n│▓▓▓▓▓│\n└─────┘'}
                </pre>
                {isOpen && tier && (
                  <p className={`mt-1 text-[10px] ${tierCls}`}>{tier.label}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="min-h-[2rem] text-center">
        {phase === 'revealed' && tier && (
          <p className={`text-base ${tierTextClass(tier.color)}`}>
            ★ {tier.label} · {tier.loot}
          </p>
        )}
        {phase === 'pulling' && (
          <p className="text-phos animate-pulse">opening crate...</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-dim/30 pt-2">
        <button
          onClick={pull}
          disabled={phase === 'pulling'}
          className={`border px-3 py-1.5 ${
            phase === 'pulling'
              ? 'border-dim text-dim'
              : 'border-phos text-phos hover:bg-phos hover:text-void hover:shadow-phos'
          }`}
        >
          [ {phase === 'pulling' ? 'rolling...' : 'pull crate'} ]
        </button>
      </div>

      <style jsx>{`
        @keyframes jiggle {
          from { transform: translateY(0); }
          to   { transform: translateY(-2px); }
        }
      `}</style>
    </div>
  );
}
