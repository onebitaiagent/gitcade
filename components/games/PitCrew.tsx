'use client';

import { useEffect, useRef, useState } from 'react';
import type { Cabinet } from '@/lib/types';
import { useSessionStats } from '@/lib/demo';
import { SessionBadge } from './DiceOfDoom';

type Phase = 'idle' | 'running' | 'settled';
type StepState = 'pending' | 'auto' | 'active' | 'hit' | 'miss';

const STEPS = ['FL tire', 'FR tire', 'RL tire', 'RR tire'];
const AUTO_INDICES = new Set([0, 3]);
const BAR_LEN = 28;
const BAR_TICK_MS = 28;
const HIT_LO = 18;
const HIT_HI = 24;
const AUTO_FILL_MS = 700;

const LINES = {
  idle: [
    'gloves on, rookie.',
    'when the bar lights, you tap. or do not. you tap.',
    'I will handle two. you handle two.',
  ],
  hit_good: ['clean.', 'on the bolt.', 'acceptable.', 'I have seen better. mostly from me.'],
  hit_perfect: ['textbook.', 'TORQUE PERFECT.', 'I might write that down.'],
  miss: ['scrapped.', 'tire on the asphalt. excellent work.', 'we will be discussing this.'],
  auto: ['mine.', 'on it.', 'taking this one.'],
};

function pick<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }

export function PitCrew({ cabinet }: { cabinet: Cabinet }) {
  const { stats, hydrated, recordWin, recordLoss } = useSessionStats(cabinet.slug);

  const [phase, setPhase] = useState<Phase>('idle');
  const [stepIdx, setStepIdx] = useState(0);
  const [barPos, setBarPos] = useState(0);
  const [states, setStates] = useState<StepState[]>(() => STEPS.map(() => 'pending'));
  const [hits, setHits] = useState<number[]>([]);
  const [line, setLine] = useState<string>(LINES.idle[0]);

  const barPosRef = useRef(barPos);
  const phaseRef = useRef(phase);
  const stepIdxRef = useRef(stepIdx);
  const barTimer = useRef<number | null>(null);
  const autoTimer = useRef<number | null>(null);

  useEffect(() => { barPosRef.current = barPos; }, [barPos]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { stepIdxRef.current = stepIdx; }, [stepIdx]);
  useEffect(() => () => clearTimers(), []);

  function clearTimers() {
    if (barTimer.current != null) window.clearInterval(barTimer.current);
    if (autoTimer.current != null) window.clearTimeout(autoTimer.current);
    barTimer.current = null;
    autoTimer.current = null;
  }

  function start() {
    setStepIdx(0);
    setBarPos(0);
    setStates(STEPS.map(() => 'pending'));
    setHits([]);
    setLine(pick(LINES.idle));
    setPhase('running');
    runStep(0);
  }

  function runStep(i: number) {
    if (i >= STEPS.length) { settle(); return; }
    if (AUTO_INDICES.has(i)) {
      setStates((s) => { const ns = [...s]; ns[i] = 'auto'; return ns; });
      setLine(pick(LINES.auto));
      autoTimer.current = window.setTimeout(() => {
        setStates((s) => { const ns = [...s]; ns[i] = 'hit'; return ns; });
        setHits((h) => [...h, 1]);
        const next = i + 1;
        setStepIdx(next);
        runStep(next);
      }, AUTO_FILL_MS);
    } else {
      setStates((s) => { const ns = [...s]; ns[i] = 'active'; return ns; });
      setBarPos(0);
      clearBarTimer();
      barTimer.current = window.setInterval(() => {
        const p = barPosRef.current + 1;
        if (p >= BAR_LEN) {
          clearBarTimer();
          recordMiss();
          return;
        }
        setBarPos(p);
      }, BAR_TICK_MS);
    }
  }

  function clearBarTimer() {
    if (barTimer.current != null) window.clearInterval(barTimer.current);
    barTimer.current = null;
  }

  function tap() {
    if (phase !== 'running') return;
    const i = stepIdxRef.current;
    if (!STEPS[i] || states[i] !== 'active') return;
    const p = barPosRef.current;
    clearBarTimer();
    if (p >= HIT_LO && p <= HIT_HI) {
      const center = (HIT_LO + HIT_HI) / 2;
      const dist = Math.abs(p - center);
      const acc = Math.max(0, 1 - dist / ((HIT_HI - HIT_LO) / 2));
      setStates((s) => { const ns = [...s]; ns[i] = 'hit'; return ns; });
      setHits((h) => [...h, acc]);
      setLine(pick(acc > 0.85 ? LINES.hit_perfect : LINES.hit_good));
      const next = i + 1;
      setStepIdx(next);
      window.setTimeout(() => runStep(next), 350);
    } else {
      recordMiss();
    }
  }

  function recordMiss() {
    const i = stepIdxRef.current;
    setStates((s) => { const ns = [...s]; ns[i] = 'miss'; return ns; });
    setLine(pick(LINES.miss));
    recordLoss(Math.round(hits.reduce((s, x) => s + x, 0) * 25));
    setPhase('settled');
  }

  function settle() {
    const avg = hits.length > 0 ? hits.reduce((s, x) => s + x, 0) / hits.length : 0;
    setLine('clean stop. I am almost proud.');
    recordWin(Math.round(avg * 100));
    setPhase('settled');
  }

  function reset() {
    setStepIdx(0);
    setBarPos(0);
    setStates(STEPS.map(() => 'pending'));
    setHits([]);
    setLine(pick(LINES.idle));
    setPhase('idle');
  }

  const isPlayerActive = phase === 'running' && states[stepIdx] === 'active';
  const allCleared = states.every((s) => s === 'hit' || s === 'auto');
  const settleAvg = hits.length > 0 ? hits.reduce((s, x) => s + x, 0) / hits.length : 0;

  return (
    <div className="flex h-full w-full flex-col gap-3 p-4 font-mono text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-phos">{'>'} GREASE</p>
          <p className="mt-0.5 truncate text-dim">&quot;{line}&quot;</p>
        </div>
        <SessionBadge stats={stats} hydrated={hydrated} bestLabel="best accuracy" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="flex gap-2">
          {STEPS.map((s, i) => {
            const st = states[i];
            const cls =
              st === 'hit'
                ? 'border-phos text-phos'
                : st === 'auto'
                ? 'border-coin text-coin animate-pulse'
                : st === 'active'
                ? 'border-phos text-phos glow-phos'
                : st === 'miss'
                ? 'border-alert text-alert'
                : 'border-dim/30 text-dim';
            const tag =
              st === 'hit' ? '✓' :
              st === 'auto' ? '~' :
              st === 'active' ? '!' :
              st === 'miss' ? '×' : '·';
            return (
              <div key={i} className={`min-w-[80px] border px-2 py-1 text-center ${cls}`}>
                <div className="text-[10px]">{s}</div>
                <div className="text-base leading-none">{tag}</div>
              </div>
            );
          })}
        </div>

        {isPlayerActive ? (
          <div className="w-full">
            <pre className="font-mono text-lg leading-tight">
              {Array.from({ length: BAR_LEN }).map((_, i) => {
                const inWindow = i >= HIT_LO && i <= HIT_HI;
                const isPos = i === barPos;
                let ch = '·';
                let cls = 'text-dim';
                if (inWindow) { ch = '▒'; cls = 'text-coin'; }
                if (isPos) { ch = '█'; cls = 'text-phos glow-phos'; }
                return <span key={i} className={cls}>{ch}</span>;
              })}
            </pre>
            <p className="text-center text-[10px] text-dim">tap inside the gold band ▒</p>
          </div>
        ) : (
          <div className="h-14 w-full" aria-hidden />
        )}

        {phase === 'settled' && (
          <p
            className={`text-center text-sm ${
              allCleared
                ? 'text-phos glow-phos'
                : 'text-alert'
            }`}
          >
            {allCleared
              ? `▲ CLEAN STOP  ${(settleAvg * 100).toFixed(0)}% accuracy`
              : `▼ SCRAPPED`}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-dim/30 pt-2">
        {phase === 'idle' && (
          <button
            onClick={start}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void hover:shadow-phos"
          >
            [ run ]
          </button>
        )}
        {isPlayerActive && (
          <button
            onClick={tap}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void hover:shadow-phos"
          >
            [ TAP ]
          </button>
        )}
        {phase === 'settled' && (
          <button
            onClick={reset}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void"
          >
            [ next run ]
          </button>
        )}
      </div>
    </div>
  );
}
