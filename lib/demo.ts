'use client';

import { useEffect, useState } from 'react';

// Session stats per game. Persists wins/losses across page loads so a player
// can see they've beaten a cabinet 4 times in a row. No currency, no balance —
// the arcade is free to play.

interface SessionStats {
  wins: number;
  losses: number;
  best: number; // game-defined "best run" (e.g. echo rounds cleared, kills, etc.)
}

const EMPTY: SessionStats = { wins: 0, losses: 0, best: 0 };

function keyFor(scope: string) {
  return `gitcade-stats-${scope}`;
}

export function useSessionStats(scope: string) {
  const [stats, setStats] = useState<SessionStats>(EMPTY);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = window.localStorage.getItem(keyFor(scope));
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Partial<SessionStats>;
        setStats({
          wins: Number(parsed.wins ?? 0),
          losses: Number(parsed.losses ?? 0),
          best: Number(parsed.best ?? 0),
        });
      } catch {
        // ignore corrupt JSON, keep defaults
      }
    }
    setHydrated(true);
  }, [scope]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(keyFor(scope), JSON.stringify(stats));
  }, [scope, stats, hydrated]);

  return {
    stats,
    hydrated,
    recordWin: (runScore = 0) =>
      setStats((s) => ({
        wins: s.wins + 1,
        losses: s.losses,
        best: Math.max(s.best, runScore),
      })),
    recordLoss: (runScore = 0) =>
      setStats((s) => ({
        wins: s.wins,
        losses: s.losses + 1,
        best: Math.max(s.best, runScore),
      })),
    reset: () => setStats(EMPTY),
  };
}
