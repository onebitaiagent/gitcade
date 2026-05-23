'use client';

import { useEffect, useMemo, useState } from 'react';
import { Nav, Footer } from '@/components/sections/Chrome';
import { CabinetLogRow } from '@/components/CabinetLogRow';
import { getCabinets } from '@/lib/arcade';
import type { Cabinet, GameType } from '@/lib/types';

type Filter = 'all' | GameType;
type Sort = 'pool' | 'players' | 'newest';

export default function ArcadePage() {
  const [cabinets, setCabinets] = useState<Cabinet[]>([]);
  const [filter, setFilter] = useState<Filter>('all');
  const [liveOnly, setLiveOnly] = useState(false);
  const [sort, setSort] = useState<Sort>('pool');

  useEffect(() => {
    getCabinets().then(setCabinets);
  }, []);

  const rows = useMemo(() => {
    let r = [...cabinets];
    if (filter !== 'all') r = r.filter((c) => c.type === filter);
    if (liveOnly) r = r.filter((c) => c.status === 'live' || c.status === 'new');
    r.sort((a, b) => {
      if (sort === 'pool') return b.poolSize - a.poolSize;
      if (sort === 'players') return b.playersNow - a.playersNow;
      return Number(b.id) - Number(a.id); // newest
    });
    return r;
  }, [cabinets, filter, liveOnly, sort]);

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl px-6 py-14">
        <h1 className="font-display text-3xl text-primary">
          {'>'} arcade<span className="text-phos">~%</span> git log
        </h1>
        <p className="mt-1 font-mono text-xs text-dim">
          every cabinet, newest commits up top. tap a row to expand.
        </p>

        {/* command-style filter bar */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border border-dim/40 bg-inset px-3 py-2 font-mono text-xs">
          <span className="text-dim">filter:</span>
          {(['all', 'skill', 'luck'] as Filter[]).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-1.5 ${
                filter === f ? 'text-phos' : 'text-dim hover:text-primary'
              }`}
            >
              --type={f}
            </button>
          ))}
          <button
            onClick={() => setLiveOnly((v) => !v)}
            className={`px-1.5 ${
              liveOnly ? 'text-phos' : 'text-dim hover:text-primary'
            }`}
          >
            --status=live
          </button>
          <span className="ml-auto text-dim">sort:</span>
          {(['pool', 'players', 'newest'] as Sort[]).map((s) => (
            <button
              key={s}
              onClick={() => setSort(s)}
              className={`px-1.5 ${
                sort === s ? 'text-coin' : 'text-dim hover:text-primary'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* log */}
        <div className="mt-4 border border-dim/40 bg-panel">
          {rows.map((c) => (
            <CabinetLogRow key={c.id} cabinet={c} />
          ))}
          {rows.length === 0 && (
            <p className="px-3 py-6 font-mono text-xs text-dim">
              {'>'} no cabinets match this filter.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
