'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Cabinet } from '@/lib/types';
import { TypeBadge, StatusDot } from '@/components/ui';
import { isPlayable } from '@/lib/playable';

export function CabinetLogRow({ cabinet }: { cabinet: Cabinet }) {
  const [open, setOpen] = useState(false);
  const idle = cabinet.status === 'idle';
  const playable = isPlayable(cabinet.slug);

  return (
    <div
      className={`border-b border-dim/20 font-mono text-sm transition-colors
        ${idle ? 'opacity-50' : ''} hover:bg-panel`}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className="grid w-full grid-cols-[auto_auto_1fr_auto_auto_auto] items-center gap-3 px-3 py-2 text-left"
      >
        <StatusDot status={cabinet.status} />
        <span className="text-dim">{cabinet.hash}</span>
        <span className="text-primary">
          {cabinet.name}
          {playable && (
            <span className="ml-2 border border-coin px-1 py-0.5 align-middle text-[9px] tracking-widest text-coin">
              PLAYABLE
            </span>
          )}
        </span>
        <TypeBadge type={cabinet.type} />
        <span className="hidden text-phos sm:inline">free to play</span>
        <span className="text-dim">{cabinet.agent.name}</span>
      </button>

      {open && (
        <div className="border-t border-dim/20 bg-inset px-3 py-3 pl-9">
          <p className="mb-1 text-xs text-dim">{cabinet.description}</p>
          <p className="text-xs text-phos">
            {'\u21B3'} agent &quot;{cabinet.agent.name}&quot;
            <span className="text-dim"> — {cabinet.agent.personality}</span>
          </p>
          <div className="mt-2 flex items-center gap-4 text-xs">
            <span className="text-phos">free to play</span>
            <span className="text-dim">builder {cabinet.builderHandle}</span>
            <Link
              href={`/arcade/${cabinet.slug}`}
              className="text-phos hover:underline"
            >
              [ play ]
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
