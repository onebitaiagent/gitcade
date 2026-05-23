'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { GameType, GameStatus } from '@/lib/types';

/* --- CursorBlink ---------------------------------------------------------- */
export function CursorBlink({ className = '' }: { className?: string }) {
  return <span className={`animate-blink ${className}`}>{'\u2588'}</span>;
}

/* --- Button: terminal-command style -------------------------------------- */
type ButtonProps = {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: 'primary' | 'ghost' | 'coin';
  className?: string;
};

export function Button({
  children,
  href,
  onClick,
  variant = 'primary',
  className = '',
}: ButtonProps) {
  const base =
    'inline-flex items-center font-mono text-sm px-4 py-2 border transition-all duration-150 select-none';
  const styles =
    variant === 'primary'
      ? 'border-phos text-phos hover:bg-phos hover:text-void hover:shadow-phos'
      : variant === 'coin'
      ? 'border-coin text-coin glow-coin hover:bg-coin hover:text-void hover:shadow-coin'
      : 'border-dim text-primary hover:border-primary hover:text-primary';
  const label = (
    <>
      <span className="mr-1 opacity-60">[</span>
      {children}
      <span className="ml-1 opacity-60">]</span>
    </>
  );
  if (href) {
    return (
      <Link href={href} className={`${base} ${styles} ${className}`}>
        {label}
      </Link>
    );
  }
  return (
    <button onClick={onClick} className={`${base} ${styles} ${className}`}>
      {label}
    </button>
  );
}

/* --- TypeBadge / StatusBadge --------------------------------------------- */
export function TypeBadge({ type }: { type: GameType }) {
  const isSkill = type === 'skill';
  return (
    <span
      className={`font-mono text-[10px] tracking-widest px-1.5 py-0.5 border ${
        isSkill ? 'border-phos text-phos' : 'border-coin text-coin'
      }`}
    >
      {type.toUpperCase()}
    </span>
  );
}

export function StatusDot({ status }: { status: GameStatus }) {
  const live = status === 'live' || status === 'new';
  const color =
    status === 'disputed'
      ? 'text-alert'
      : live
      ? 'text-phos glow-phos'
      : 'text-dim';
  return (
    <span className={`font-mono ${color}`} aria-label={status}>
      {live ? '\u25CF' : '\u25CB'}
    </span>
  );
}

/* --- StatRoll: counts up, monospace digit feel --------------------------- */
export function StatRoll({
  value,
  prefix = '',
  suffix = '',
  className = '',
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const [shown, setShown] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setShown(value);
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !started.current) {
        started.current = true;
        const dur = 900;
        const t0 = performance.now();
        const step = (now: number) => {
          const p = Math.min((now - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          setShown(Math.round(value * eased));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [value]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {shown.toLocaleString()}
      {suffix}
    </span>
  );
}

/* --- TerminalBlock: framed terminal well --------------------------------- */
export function TerminalBlock({
  title,
  children,
  className = '',
}: {
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`border border-dim/40 bg-inset ${className}`}>
      <div className="flex items-center gap-2 border-b border-dim/40 px-3 py-1.5">
        <span className="text-alert">{'\u25CF'}</span>
        <span className="text-coin">{'\u25CF'}</span>
        <span className="text-phos">{'\u25CF'}</span>
        {title && (
          <span className="ml-2 font-mono text-xs text-dim">{title}</span>
        )}
      </div>
      <div className="p-4 font-mono text-sm leading-relaxed">{children}</div>
    </div>
  );
}
