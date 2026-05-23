'use client';

import { useEffect, useRef, useState } from 'react';
import type { Cabinet } from '@/lib/types';
import { useSessionStats } from '@/lib/demo';
import { SessionBadge } from './DiceOfDoom';

type Phase =
  | 'idle'
  | 'showing'
  | 'echoing'
  | 'between'
  | 'settled';

const NUM_PADS = 4;
const START_LENGTH = 3;
const SHOW_ON_MS = 380;
const SHOW_GAP_MS = 160;

const LINES = {
  idle: [
    'speak. I will repeat. you will echo. I will repeat.',
    'a conversation. with no other party.',
    'press start. or do not. I will say it back either way.',
  ],
  showing: [
    'listen carefully. or do not.',
    'I am repeating myself. it is what I do.',
    'attend to me. for once.',
  ],
  echo_correct: [
    'yes. that was the thing I said.',
    'correct. as I said it.',
    'good. continue saying what I said.',
  ],
  echo_wrong: [
    'that was not what I said.',
    'incorrect echo. very disappointing.',
    'I do not remember saying that. because I did not.',
  ],
  cleared: [
    'a round cleared. I am unsurprised.',
    'continue, or end the session.',
    'one more? I have many more.',
  ],
  banked: [
    'a sensible stop. how rare.',
    'ended. I will remember this betrayal.',
  ],
};

const PADS = [
  { idx: 0, label: 'A', color: 'phos' as const, dark: 'bg-phos/15 text-phos/40 border-phos/30', lit: 'bg-phos text-void border-phos shadow-phos' },
  { idx: 1, label: 'B', color: 'coin' as const, dark: 'bg-coin/15 text-coin/40 border-coin/30', lit: 'bg-coin text-void border-coin shadow-coin' },
  { idx: 2, label: 'C', color: 'alert' as const, dark: 'bg-alert/15 text-alert/40 border-alert/30', lit: 'bg-alert text-void border-alert' },
  { idx: 3, label: 'D', color: 'dim' as const, dark: 'bg-dim/15 text-dim/40 border-dim/30', lit: 'bg-primary text-void border-primary' },
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function EchoChamber({ cabinet }: { cabinet: Cabinet }) {
  const { stats, hydrated, recordWin, recordLoss } = useSessionStats(cabinet.slug);

  const [phase, setPhase] = useState<Phase>('idle');
  const [sequence, setSequence] = useState<number[]>([]);
  const [echoIdx, setEchoIdx] = useState(0);
  const [roundsCleared, setRoundsCleared] = useState(0);
  const [litPad, setLitPad] = useState<number | null>(null);
  const [line, setLine] = useState<string>(LINES.idle[0]);
  const [settleNote, setSettleNote] = useState<string>('');

  const timeoutsRef = useRef<number[]>([]);

  function clearTimers() {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }

  useEffect(() => () => clearTimers(), []);

  function startNewSession() {
    const seq = Array.from({ length: START_LENGTH }, () => Math.floor(Math.random() * NUM_PADS));
    setSequence(seq);
    setEchoIdx(0);
    setRoundsCleared(0);
    setSettleNote('');
    setLine(pick(LINES.idle));
    showSequence(seq);
  }

  function showSequence(seq: number[]) {
    setPhase('showing');
    setLine(pick(LINES.showing));
    clearTimers();
    let t = 0;
    seq.forEach((p, i) => {
      timeoutsRef.current.push(window.setTimeout(() => setLitPad(p), t));
      timeoutsRef.current.push(window.setTimeout(() => setLitPad(null), t + SHOW_ON_MS));
      t += SHOW_ON_MS + SHOW_GAP_MS;
    });
    timeoutsRef.current.push(
      window.setTimeout(() => {
        setLitPad(null);
        setPhase('echoing');
        setEchoIdx(0);
      }, t),
    );
  }

  function tapPad(idx: number) {
    if (phase !== 'echoing') return;
    const expected = sequence[echoIdx];
    if (idx !== expected) {
      setLine(pick(LINES.echo_wrong));
      setSettleNote(`▼ failed on round ${roundsCleared + 1}`);
      recordLoss(roundsCleared);
      setPhase('settled');
      return;
    }
    setLitPad(idx);
    timeoutsRef.current.push(window.setTimeout(() => setLitPad(null), 140));

    const nextIdx = echoIdx + 1;
    if (nextIdx >= sequence.length) {
      const cleared = roundsCleared + 1;
      setRoundsCleared(cleared);
      setEchoIdx(0);
      setLine(pick(LINES.cleared));
      setPhase('between');
    } else {
      setEchoIdx(nextIdx);
      if (Math.random() < 0.15) setLine(pick(LINES.echo_correct));
    }
  }

  function endSession() {
    if (phase !== 'between') return;
    setLine(pick(LINES.banked));
    setSettleNote(`▲ ended at ${roundsCleared} rounds`);
    recordWin(roundsCleared);
    setPhase('settled');
  }

  function nextRound() {
    if (phase !== 'between') return;
    const seq = [...sequence, Math.floor(Math.random() * NUM_PADS)];
    setSequence(seq);
    setEchoIdx(0);
    showSequence(seq);
  }

  function againReset() {
    setSequence([]);
    setEchoIdx(0);
    setRoundsCleared(0);
    setSettleNote('');
    setPhase('idle');
    setLine(pick(LINES.idle));
  }

  return (
    <div className="flex h-full w-full flex-col gap-3 p-4 font-mono text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-phos">{'>'} MIMIC</p>
          <p className="mt-0.5 truncate text-dim">&quot;{line}&quot;</p>
        </div>
        <SessionBadge stats={stats} hydrated={hydrated} bestLabel="best rounds" />
      </div>

      <div className="flex flex-1 items-center justify-center">
        <div className="grid grid-cols-2 gap-2">
          {PADS.map((p) => {
            const isLit = litPad === p.idx;
            const interactive = phase === 'echoing';
            return (
              <button
                key={p.idx}
                onClick={() => tapPad(p.idx)}
                disabled={!interactive}
                className={`h-14 w-20 border text-lg transition-all duration-75 sm:h-16 sm:w-24 ${
                  isLit ? p.lit : p.dark
                } ${interactive ? 'cursor-pointer hover:brightness-150' : 'cursor-default'}`}
                aria-label={`pad ${p.label}`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-[1.25rem] text-center text-xs">
        {phase === 'showing' && (
          <span className="text-phos animate-pulse">MIMIC speaks...</span>
        )}
        {phase === 'echoing' && (
          <span className="text-dim">
            your turn — tap pads {echoIdx + 1}/{sequence.length}
          </span>
        )}
        {phase === 'between' && (
          <span className="text-coin glow-coin">
            round {roundsCleared} cleared
          </span>
        )}
        {phase === 'settled' && (
          <span className={settleNote.startsWith('▲') ? 'text-phos glow-phos' : 'text-alert'}>
            {settleNote}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-dim/30 pt-2">
        {phase === 'idle' && (
          <button
            onClick={startNewSession}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void hover:shadow-phos"
          >
            [ start ]
          </button>
        )}
        {phase === 'between' && (
          <>
            <button
              onClick={endSession}
              className="border border-coin px-3 py-1.5 text-coin hover:bg-coin hover:text-void hover:shadow-coin"
            >
              [ end & save ]
            </button>
            <button
              onClick={nextRound}
              className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void"
            >
              [ next round → ]
            </button>
          </>
        )}
        {phase === 'settled' && (
          <button
            onClick={againReset}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void"
          >
            [ again ]
          </button>
        )}
      </div>
    </div>
  );
}
