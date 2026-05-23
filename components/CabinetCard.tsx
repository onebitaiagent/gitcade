'use client';

import Link from 'next/link';
import type { Cabinet } from '@/lib/types';
import { TypeBadge, StatusDot } from '@/components/ui';
import { isPlayable } from '@/lib/playable';

export function CabinetCard({ cabinet }: { cabinet: Cabinet }) {
  const idle = cabinet.status === 'idle';
  const playable = isPlayable(cabinet.slug);

  return (
    <Link
      href={`/arcade/${cabinet.slug}`}
      className={`group relative block border bg-panel transition-all duration-200
        ${idle ? 'border-dim/30 opacity-60' : 'border-dim/50'}
        hover:-translate-y-1 hover:border-phos hover:shadow-phos`}
    >
      {/* hover scanline sweep */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-x-0 h-12 bg-phos/10 opacity-0
            group-hover:opacity-100 group-hover:animate-sweep"
        />
      </div>

      {/* header */}
      <div className="flex items-center justify-between border-b border-dim/40 px-3 py-2">
        <span className="flex items-center gap-2 font-mono text-xs">
          <StatusDot status={cabinet.status} />
          <span className={cabinet.status === 'idle' ? 'text-dim' : 'text-phos'}>
            {cabinet.status.toUpperCase()}
          </span>
        </span>
        <span className="flex items-center gap-2">
          {playable && (
            <span className="border border-coin px-1.5 py-0.5 font-mono text-[10px] tracking-widest text-coin glow-coin">
              PLAYABLE
            </span>
          )}
          {cabinet.status === 'new' && (
            <span className="font-mono text-[10px] tracking-widest text-coin">
              NEW
            </span>
          )}
          <TypeBadge type={cabinet.type} />
        </span>
      </div>

      {/* key art well */}
      <div className="relative m-3 aspect-[16/10] border border-dim/40 bg-inset bg-charcoal-grid">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-mono text-xs text-dim">{cabinet.hash}</span>
        </div>
      </div>

      {/* body */}
      <div className="px-3 pb-3">
        <h3 className="font-display text-lg text-primary">{cabinet.name}</h3>
        <p className="font-mono text-xs text-phos">
          {'\u21B3'} agent: &quot;{cabinet.agent.name}&quot;
        </p>
        <p className="mb-3 font-mono text-xs text-dim">
          {cabinet.agent.personality}
        </p>

        <dl className="space-y-0.5 font-mono text-xs">
          <div className="flex justify-between">
            <dt className="text-dim">cost</dt>
            <dd className="text-phos">free to play</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-dim">type</dt>
            <dd className={cabinet.type === 'skill' ? 'text-phos' : 'text-coin'}>
              {cabinet.type}
            </dd>
          </div>
        </dl>
      </div>
    </Link>
  );
}
