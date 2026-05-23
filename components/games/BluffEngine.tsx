'use client';

import { useState } from 'react';
import type { Cabinet } from '@/lib/types';
import { useSessionStats } from '@/lib/demo';
import { SessionBadge } from './DiceOfDoom';

type Phase = 'idle' | 'reveal' | 'settled';
type Pick = 'higher' | 'lower';
type Claim = 'high' | 'low' | 'vague';

const MIN_CARD = 1;
const MAX_CARD = 9;
const PIVOT = 5;
const LIE_RATE = 0.6;

const CLAIM_TEXT: Record<Claim, string> = {
  high: 'my card runs HIGH.',
  low: 'my card runs LOW.',
  vague: 'an interesting card. truly.',
};

const POSTFIX = {
  win: [
    'a lucky read.',
    'one for you. several for me.',
    'an accident. nothing more.',
    'I let you have that one. of course.',
  ],
  loss: [
    'as expected.',
    'I told you what to think. you thought it.',
    'you read me wrong. predictable.',
    'a small generosity. for now.',
  ],
};

function pickOne<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }
function rand(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function generateClaim(card: number): { claim: Claim; lied: boolean } {
  const truthful: Claim = card > PIVOT ? 'high' : card < PIVOT ? 'low' : 'vague';
  const lie = Math.random() < LIE_RATE;
  if (!lie) return { claim: truthful, lied: false };
  const choices: Claim[] = ['high', 'low', 'vague'].filter((c) => c !== truthful) as Claim[];
  return { claim: pickOne(choices), lied: true };
}

export function BluffEngine({ cabinet }: { cabinet: Cabinet }) {
  const { stats, hydrated, recordWin, recordLoss } = useSessionStats(cabinet.slug);

  const [phase, setPhase] = useState<Phase>('idle');
  const [card, setCard] = useState<number | null>(null);
  const [claim, setClaim] = useState<Claim | null>(null);
  const [lied, setLied] = useState(false);
  const [playerPick, setPlayerPick] = useState<Pick | null>(null);
  const [line, setLine] = useState<string>('one card. one statement. one lie or not.');

  function deal() {
    const c = rand(MIN_CARD, MAX_CARD);
    const { claim: cl, lied: l } = generateClaim(c);
    setCard(c);
    setClaim(cl);
    setLied(l);
    setPlayerPick(null);
    setLine(CLAIM_TEXT[cl]);
    setPhase('reveal');
  }

  function callIt(p: Pick) {
    if (phase !== 'reveal' || card == null) return;
    if (card === PIVOT) {
      setLine('a pivot card. push. how anticlimactic.');
      setPlayerPick(p);
      setPhase('settled');
      return;
    }
    const isWin =
      (p === 'higher' && card > PIVOT) ||
      (p === 'lower' && card < PIVOT);
    setPlayerPick(p);
    setLine(pickOne(isWin ? POSTFIX.win : POSTFIX.loss));
    if (isWin) recordWin(card);
    else recordLoss(card);
    setPhase('settled');
  }

  function reset() {
    setPhase('idle');
    setCard(null);
    setClaim(null);
    setPlayerPick(null);
    setLine('one card. one statement. one lie or not.');
  }

  const won = phase === 'settled' && card != null && playerPick != null && card !== PIVOT && (
    (playerPick === 'higher' && card > PIVOT) ||
    (playerPick === 'lower' && card < PIVOT)
  );
  const push = phase === 'settled' && card === PIVOT;

  return (
    <div className="flex h-full w-full flex-col gap-3 p-4 font-mono text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-phos">{'>'} POKERFACE</p>
          <p className="mt-0.5 truncate text-dim">&quot;{line}&quot;</p>
        </div>
        <SessionBadge stats={stats} hydrated={hydrated} bestLabel="high read" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-6 sm:gap-10">
          <div className="text-center">
            <p className="text-[10px] text-dim">POKERFACE</p>
            <CardFace value={phase === 'settled' ? card : null} hidden={phase !== 'settled'} color="coin" />
          </div>
          <p className="text-2xl text-dim">vs</p>
          <div className="text-center">
            <p className="text-[10px] text-dim">pivot</p>
            <CardFace value={PIVOT} color="phos" />
          </div>
        </div>

        {phase === 'idle' && (
          <p className="text-center text-dim">
            POKERFACE deals a hidden card (1–9). HIGHER or LOWER than {PIVOT}?
          </p>
        )}

        {phase === 'reveal' && (
          <p className="text-center text-coin">decide. higher than {PIVOT}, or lower?</p>
        )}

        {phase === 'settled' && card != null && (
          <div className="text-center">
            <p className={`text-sm ${push ? 'text-dim' : won ? 'text-phos glow-phos' : 'text-alert'}`}>
              {push ? '─ PUSH ─' : won ? '▲ READ' : '▼ MISREAD'}
            </p>
            <p className="mt-1 text-[10px] text-dim">
              POKERFACE held {card} · claim was &quot;{CLAIM_TEXT[claim!]}&quot; ·{' '}
              <span className={lied ? 'text-alert' : 'text-phos'}>
                {lied ? 'LIE' : 'TRUTH'}
              </span>
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-dim/30 pt-2">
        {phase === 'idle' && (
          <button
            onClick={deal}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void hover:shadow-phos"
          >
            [ deal ]
          </button>
        )}
        {phase === 'reveal' && (
          <>
            <button
              onClick={() => callIt('lower')}
              className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void"
            >
              [ LOWER than {PIVOT} ]
            </button>
            <button
              onClick={() => callIt('higher')}
              className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void"
            >
              [ HIGHER than {PIVOT} ]
            </button>
          </>
        )}
        {phase === 'settled' && (
          <button
            onClick={reset}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void"
          >
            [ next hand ]
          </button>
        )}
      </div>
    </div>
  );
}

function CardFace({
  value,
  hidden = false,
  color,
}: {
  value: number | null;
  hidden?: boolean;
  color: 'phos' | 'coin';
}) {
  const cls =
    color === 'phos'
      ? 'border-phos/60 text-phos glow-phos'
      : 'border-coin/60 text-coin glow-coin';
  return (
    <pre
      className={`inline-block border ${cls} bg-void px-3 py-1 font-mono text-lg leading-tight`}
      aria-label={hidden ? 'hidden card' : `card ${value}`}
    >
      {hidden || value == null ? '?' : value}
    </pre>
  );
}
