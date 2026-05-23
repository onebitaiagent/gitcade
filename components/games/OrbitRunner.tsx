'use client';

import { useEffect, useRef, useState } from 'react';
import type { Cabinet } from '@/lib/types';
import { useSessionStats } from '@/lib/demo';
import { SessionBadge } from './DiceOfDoom';

type Phase = 'idle' | 'cycling' | 'locked' | 'settled';

const BAR_LEN = 24;
const TARGET_CENTER = 18;
const PERFECT_RADIUS = 1;
const GOOD_RADIUS = 4;
const TICK_MS = 55;
const ATTEMPTS_PER_SESSION = 3;
const COMET_CALL_CHANCE = 0.45;
const COMET_RIGHT_RATE = 0.55;

const LINES = {
  idle: [
    'plot a course. or do not. either way, fire.',
    'orbits decay if you stare. fire something.',
    'ready when you are. or whenever, really.',
  ],
  burn_now: ['BURN NOW.', 'NOW! NOW!', 'FIRE FIRE FIRE.'],
  burn_wait: ['wait... wait...', 'hold steady...', 'not yet... not yet...'],
  good: ['textbook burn. lucky.', 'nominal trajectory. somehow.', 'I was about to say that.'],
  perfect: ['PERFECT. I called it. I did. I called it.', 'GOLD-STANDARD. I am taking partial credit.'],
  bad: ['you burned. it was a burn. of sorts.', 'we are now... vaguely further.', 'I did not see that coming. nobody did.'],
  miss: ['you missed it. just outright missed it.', 'a gentle disaster.', 'cosmic. and tragic.'],
};

function pick<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }

interface AttemptResult {
  pos: number;
  dist: number;
  tier: 'perfect' | 'good' | 'bad' | 'miss';
  score: number; // arbitrary, used for "best run"
}

function evaluate(pos: number): AttemptResult {
  const dist = Math.abs(pos - TARGET_CENTER);
  if (dist <= PERFECT_RADIUS) return { pos, dist, tier: 'perfect', score: 3 };
  if (dist <= GOOD_RADIUS) return { pos, dist, tier: 'good', score: 2 };
  if (dist <= GOOD_RADIUS + 3) return { pos, dist, tier: 'bad', score: 1 };
  return { pos, dist, tier: 'miss', score: 0 };
}

export function OrbitRunner({ cabinet }: { cabinet: Cabinet }) {
  const { stats, hydrated, recordWin, recordLoss } = useSessionStats(cabinet.slug);

  const [phase, setPhase] = useState<Phase>('idle');
  const [pos, setPos] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [attempts, setAttempts] = useState<AttemptResult[]>([]);
  const [line, setLine] = useState<string>(LINES.idle[0]);
  const [cometCall, setCometCall] = useState<'now' | 'wait' | null>(null);

  const posRef = useRef(pos);
  const dirRef = useRef(direction);
  const phaseRef = useRef(phase);
  const cycleTimer = useRef<number | null>(null);
  const callTimer = useRef<number | null>(null);

  useEffect(() => { posRef.current = pos; }, [pos]);
  useEffect(() => { dirRef.current = direction; }, [direction]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => () => stopTimers(), []);

  function stopTimers() {
    if (cycleTimer.current != null) window.clearInterval(cycleTimer.current);
    if (callTimer.current != null) window.clearTimeout(callTimer.current);
    cycleTimer.current = null;
    callTimer.current = null;
  }

  function start() {
    setAttempts([]);
    setLine(pick(LINES.idle));
    beginCycle();
  }

  function beginCycle() {
    setPos(0);
    setDirection(1);
    setPhase('cycling');
    setCometCall(null);
    cycleTimer.current = window.setInterval(() => {
      let p = posRef.current + dirRef.current;
      let d = dirRef.current;
      if (p >= BAR_LEN - 1) { p = BAR_LEN - 1; d = -1; }
      if (p <= 0) { p = 0; d = 1; }
      setPos(p);
      setDirection(d as 1 | -1);
    }, TICK_MS);

    if (Math.random() < COMET_CALL_CHANCE) {
      const delay = 400 + Math.random() * 1100;
      callTimer.current = window.setTimeout(() => {
        if (phaseRef.current !== 'cycling') return;
        const truthful = Math.random() < COMET_RIGHT_RATE;
        const inTarget = Math.abs(posRef.current - TARGET_CENTER) <= GOOD_RADIUS;
        const call: 'now' | 'wait' = (inTarget && truthful) || (!inTarget && !truthful) ? 'now' : 'wait';
        setCometCall(call);
        setLine(pick(call === 'now' ? LINES.burn_now : LINES.burn_wait));
      }, delay);
    }
  }

  function lock() {
    if (phase !== 'cycling') return;
    stopTimers();
    const result = evaluate(posRef.current);
    const allAttempts = [...attempts, result];
    setAttempts(allAttempts);
    setPhase('locked');
    setLine(pick(
      result.tier === 'perfect' ? LINES.perfect
      : result.tier === 'good' ? LINES.good
      : result.tier === 'bad' ? LINES.bad
      : LINES.miss
    ));

    window.setTimeout(() => {
      if (phaseRef.current !== 'locked') return;
      if (allAttempts.length >= ATTEMPTS_PER_SESSION) settle(allAttempts);
      else beginCycle();
    }, 1100);
  }

  function settle(allAttempts: AttemptResult[]) {
    const totalScore = allAttempts.reduce((s, a) => s + a.score, 0);
    // 5+ across 3 attempts is solid orbit. <3 is decay.
    if (totalScore >= 5) recordWin(totalScore);
    else recordLoss(totalScore);
    setPhase('settled');
  }

  function reset() {
    setAttempts([]);
    setPhase('idle');
    setLine(pick(LINES.idle));
    setCometCall(null);
  }

  const totalScore = attempts.reduce((s, a) => s + a.score, 0);
  const orbitAchieved = totalScore >= 5;

  return (
    <div className="flex h-full w-full flex-col gap-3 p-4 font-mono text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-phos">{'>'} COMET {cometCall && <span className="text-coin">[ {cometCall.toUpperCase()} ]</span>}</p>
          <p className="mt-0.5 truncate text-dim">&quot;{line}&quot;</p>
        </div>
        <SessionBadge stats={stats} hydrated={hydrated} bestLabel="best score" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <pre className="font-mono text-lg leading-tight">
          {Array.from({ length: BAR_LEN }).map((_, i) => {
            const isPos = i === pos && (phase === 'cycling' || phase === 'locked');
            const inPerfect = Math.abs(i - TARGET_CENTER) <= PERFECT_RADIUS;
            const inGood = Math.abs(i - TARGET_CENTER) <= GOOD_RADIUS;
            let ch = '·';
            let cls = 'text-dim';
            if (inPerfect) { ch = '▒'; cls = 'text-coin glow-coin'; }
            else if (inGood) { ch = '░'; cls = 'text-coin/60'; }
            if (isPos) {
              ch = '█';
              cls = phase === 'locked' ? 'text-primary' : 'text-phos glow-phos';
            }
            return <span key={i} className={cls}>{ch}</span>;
          })}
        </pre>
        <div className="text-center text-[10px] text-dim">
          ▒ perfect window · ░ good window
        </div>

        <div className="flex gap-3 text-[10px]">
          {Array.from({ length: ATTEMPTS_PER_SESSION }).map((_, i) => {
            const a = attempts[i];
            return (
              <span
                key={i}
                className={`border px-2 py-0.5 ${
                  a == null
                    ? 'border-dim/30 text-dim'
                    : a.tier === 'perfect'
                    ? 'border-coin text-coin glow-coin'
                    : a.tier === 'good'
                    ? 'border-phos text-phos'
                    : a.tier === 'bad'
                    ? 'border-dim text-dim'
                    : 'border-alert text-alert'
                }`}
              >
                {a == null ? `#${i + 1} ···` : `#${i + 1} ${a.tier}`}
              </span>
            );
          })}
        </div>

        {phase === 'settled' && (
          <p
            className={`text-center text-sm ${
              orbitAchieved ? 'text-phos glow-phos' : 'text-alert'
            }`}
          >
            {orbitAchieved
              ? `▲ ORBIT ACHIEVED  score ${totalScore}`
              : `▼ DECAY  score ${totalScore}`}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-dim/30 pt-2">
        {phase === 'idle' && (
          <button
            onClick={start}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void hover:shadow-phos"
          >
            [ launch ]
          </button>
        )}
        {phase === 'cycling' && (
          <button
            onClick={lock}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void hover:shadow-phos"
          >
            [ BURN ]
          </button>
        )}
        {phase === 'locked' && (
          <span className="text-dim">[ recalculating... ]</span>
        )}
        {phase === 'settled' && (
          <button
            onClick={reset}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void"
          >
            [ relaunch ]
          </button>
        )}
      </div>
    </div>
  );
}
