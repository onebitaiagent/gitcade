'use client';

import { useEffect, useRef, useState } from 'react';
import type { Cabinet } from '@/lib/types';
import { useSessionStats } from '@/lib/demo';
import { SessionBadge } from './DiceOfDoom';

const COLS = 7;
const ROWS = 4;
const SURVIVE_MS = 30000;
const SPAWN_START_MS = 1100;
const SPAWN_FLOOR_MS = 320;
const SARGE_TICK_MS = 2500;
const OVERFLOW_LIMIT = 6;

type Phase = 'idle' | 'playing' | 'won' | 'lost';

const LINES = {
  idle: [
    'on your feet, rookie.',
    'I have killed pixels older than you. begin.',
    'press start. or I will press it for you.',
  ],
  spawn: [
    'contact! left side!',
    'I see one. you see one. shoot one.',
    'they keep coming. how surprising.',
  ],
  sargeKill: [
    'covering fire. you are welcome.',
    'that one was free. the next is yours.',
    'do try to keep up.',
  ],
  won: [
    'wave clear. acceptable.',
    'I have seen worse. recently.',
    'you held the line. once.',
  ],
  lost: [
    'overrun. predictable.',
    'a wipe. I assume that was your plan.',
    'we will not be discussing this.',
  ],
};

function pick<T>(a: T[]): T { return a[Math.floor(Math.random() * a.length)]; }

export function CoopShooter({ cabinet }: { cabinet: Cabinet }) {
  const { stats, hydrated, recordWin, recordLoss } = useSessionStats(cabinet.slug);

  const [phase, setPhase] = useState<Phase>('idle');
  const [enemies, setEnemies] = useState<Set<string>>(new Set());
  const [kills, setKills] = useState(0);
  const [sargeKills, setSargeKills] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SURVIVE_MS);
  const [line, setLine] = useState<string>(LINES.idle[0]);
  const [sargeFlash, setSargeFlash] = useState<string | null>(null);

  const enemiesRef = useRef(enemies);
  const phaseRef = useRef(phase);
  const killsRef = useRef(0);
  const startedAt = useRef<number>(0);
  const spawnTimer = useRef<number | null>(null);
  const sargeTimer = useRef<number | null>(null);
  const tickTimer = useRef<number | null>(null);

  useEffect(() => { enemiesRef.current = enemies; }, [enemies]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { killsRef.current = kills; }, [kills]);

  function clearTimers() {
    if (spawnTimer.current != null) window.clearTimeout(spawnTimer.current);
    if (sargeTimer.current != null) window.clearInterval(sargeTimer.current);
    if (tickTimer.current != null) window.clearInterval(tickTimer.current);
    spawnTimer.current = null;
    sargeTimer.current = null;
    tickTimer.current = null;
  }

  useEffect(() => () => clearTimers(), []);

  function start() {
    setEnemies(new Set());
    setKills(0);
    setSargeKills(0);
    setTimeLeft(SURVIVE_MS);
    setLine(pick(LINES.idle));
    setPhase('playing');
    phaseRef.current = 'playing';
    enemiesRef.current = new Set();
    killsRef.current = 0;
    startedAt.current = performance.now();
    scheduleSpawn();
    sargeTimer.current = window.setInterval(sargeTick, SARGE_TICK_MS);
    tickTimer.current = window.setInterval(timeTick, 100);
  }

  function scheduleSpawn() {
    if (phaseRef.current !== 'playing') return;
    const elapsed = performance.now() - startedAt.current;
    const t = Math.max(
      SPAWN_FLOOR_MS,
      SPAWN_START_MS - (elapsed / SURVIVE_MS) * (SPAWN_START_MS - SPAWN_FLOOR_MS),
    );
    spawnTimer.current = window.setTimeout(() => {
      spawnOne();
      scheduleSpawn();
    }, t);
  }

  function spawnOne() {
    if (phaseRef.current !== 'playing') return;
    const open: string[] = [];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const k = `${x},${y}`;
        if (!enemiesRef.current.has(k)) open.push(k);
      }
    }
    if (open.length === 0) return;
    const next = new Set(enemiesRef.current);
    next.add(pick(open));
    setEnemies(next);
    enemiesRef.current = next;
    if (Math.random() < 0.2) setLine(pick(LINES.spawn));
    if (next.size >= OVERFLOW_LIMIT) endRound('lost');
  }

  function sargeTick() {
    if (phaseRef.current !== 'playing') return;
    if (enemiesRef.current.size === 0) return;
    const all = Array.from(enemiesRef.current);
    const target = pick(all);
    const next = new Set(enemiesRef.current);
    next.delete(target);
    setEnemies(next);
    enemiesRef.current = next;
    setSargeKills((k) => k + 1);
    setSargeFlash(target);
    window.setTimeout(() => setSargeFlash((cur) => (cur === target ? null : cur)), 220);
    if (Math.random() < 0.3) setLine(pick(LINES.sargeKill));
  }

  function timeTick() {
    if (phaseRef.current !== 'playing') return;
    const elapsed = performance.now() - startedAt.current;
    const left = Math.max(0, SURVIVE_MS - elapsed);
    setTimeLeft(left);
    if (left <= 0) endRound('won');
  }

  function shoot(x: number, y: number) {
    if (phase !== 'playing') return;
    const key = `${x},${y}`;
    if (!enemiesRef.current.has(key)) return;
    const next = new Set(enemiesRef.current);
    next.delete(key);
    setEnemies(next);
    enemiesRef.current = next;
    killsRef.current = killsRef.current + 1;
    setKills(killsRef.current);
  }

  function endRound(result: 'won' | 'lost') {
    clearTimers();
    phaseRef.current = result;
    if (result === 'won') {
      setLine(pick(LINES.won));
      recordWin(killsRef.current);
    } else {
      setLine(pick(LINES.lost));
      recordLoss(killsRef.current);
    }
    setPhase(result);
  }

  const seconds = (timeLeft / 1000).toFixed(1);
  const onBoard = enemies.size;

  return (
    <div className="flex h-full w-full flex-col gap-2 p-3 font-mono text-xs">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-phos">{'>'} SARGE</p>
          <p className="mt-0.5 truncate text-dim">&quot;{line}&quot;</p>
        </div>
        <SessionBadge stats={stats} hydrated={hydrated} bestLabel="best kills" />
      </div>

      <div className="flex flex-1 items-center justify-center">
        <div
          className="grid gap-0.5 border border-dim/40 bg-void p-1"
          style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
        >
          {Array.from({ length: ROWS }).flatMap((_, y) =>
            Array.from({ length: COLS }).map((__, x) => {
              const key = `${x},${y}`;
              const hasEnemy = enemies.has(key);
              const flash = sargeFlash === key;
              return (
                <button
                  key={key}
                  onClick={() => shoot(x, y)}
                  disabled={phase !== 'playing' || !hasEnemy}
                  className={`aspect-square w-7 border text-center leading-[1.75rem] sm:w-8 sm:leading-[2rem] ${
                    flash
                      ? 'border-coin bg-coin text-void'
                      : hasEnemy
                      ? 'border-alert bg-alert/30 text-alert hover:bg-alert hover:text-void cursor-pointer'
                      : 'border-dim/20 bg-inset text-dim/30'
                  }`}
                  aria-label={hasEnemy ? `enemy ${x},${y}` : 'empty'}
                >
                  {flash ? '×' : hasEnemy ? '◆' : '·'}
                </button>
              );
            }),
          )}
        </div>
      </div>

      <div className="flex justify-between text-[10px] text-dim">
        <span>you: <span className="text-phos">{kills}</span> kills</span>
        <span>SARGE: <span className="text-coin">{sargeKills}</span> kills</span>
        <span>on board: <span className={onBoard >= OVERFLOW_LIMIT - 1 ? 'text-alert' : 'text-primary'}>{onBoard}/{OVERFLOW_LIMIT}</span></span>
        <span>time: <span className={timeLeft < 5000 ? 'text-alert' : 'text-coin'}>{seconds}s</span></span>
      </div>

      {(phase === 'won' || phase === 'lost') && (
        <p
          className={`text-center text-sm ${
            phase === 'won' ? 'text-phos glow-phos' : 'text-alert'
          }`}
        >
          {phase === 'won' ? `▲ WAVE CLEAR  ${kills} kills` : `▼ OVERRUN`}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-dim/30 pt-2">
        {(phase === 'idle' || phase === 'won' || phase === 'lost') && (
          <button
            onClick={start}
            className="border border-phos px-3 py-1.5 text-phos hover:bg-phos hover:text-void hover:shadow-phos"
          >
            [ engage ]
          </button>
        )}
        {phase === 'playing' && (
          <span className="text-dim">[ click enemies ◆ to fire ]</span>
        )}
      </div>
    </div>
  );
}
