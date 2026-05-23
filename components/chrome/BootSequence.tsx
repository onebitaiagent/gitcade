'use client';

import { useEffect, useState } from 'react';

const BOOT_LINES = [
  '> initializing gitcade arcade...',
  '> mounting cabinets ......... ok',
  '> agent runtimes online ...... ok',
  '> free play mode: enabled',
  '> ready.',
];

type Phase = 'idle' | 'booting' | 'flicker' | 'done';

/**
 * Plays once per session. Types out a boot log, "powers on" with a CRT
 * flicker, then unmounts. Skippable. Respects prefers-reduced-motion.
 */
export function BootSequence() {
  const [phase, setPhase] = useState<Phase>('done');
  const [visibleLines, setVisibleLines] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const seen = window.sessionStorage.getItem('gitcade-booted');

    if (reduced || seen) {
      setPhase('done');
      return;
    }

    setPhase('booting');
    let i = 0;
    const tick = window.setInterval(() => {
      i += 1;
      setVisibleLines(i);
      if (i >= BOOT_LINES.length) {
        window.clearInterval(tick);
        window.setTimeout(() => setPhase('flicker'), 450);
      }
    }, 260);

    return () => window.clearInterval(tick);
  }, []);

  useEffect(() => {
    if (phase !== 'flicker') return;
    const t = window.setTimeout(() => {
      window.sessionStorage.setItem('gitcade-booted', '1');
      setPhase('done');
    }, 600);
    return () => window.clearTimeout(t);
  }, [phase]);

  function skip() {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem('gitcade-booted', '1');
    }
    setPhase('done');
  }

  if (phase === 'done') return null;

  if (phase === 'flicker') {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-[60] bg-void animate-flicker"
        aria-hidden
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex flex-col justify-center bg-void px-8 font-mono text-sm"
      role="status"
      aria-label="Booting GitCade"
    >
      <div className="mx-auto w-full max-w-2xl">
        {BOOT_LINES.slice(0, visibleLines).map((line, idx) => (
          <p
            key={idx}
            className={
              line.includes('live') || line.includes('ready')
                ? 'text-phos glow-phos'
                : 'text-dim'
            }
          >
            {line}
          </p>
        ))}
        <span className="text-phos animate-blink">{'\u2588'}</span>
      </div>
      <button
        onClick={skip}
        className="absolute bottom-8 right-8 text-xs text-dim hover:text-primary"
      >
        [ skip ]
      </button>
    </div>
  );
}
