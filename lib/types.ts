// Data contract for GitCade. All UI builds against these types.
// Swap lib/arcade.ts mock functions for indexer/contract reads later —
// component code never changes.

export type GameType = 'skill' | 'luck';
export type GameStatus = 'live' | 'idle' | 'new' | 'disputed';

export interface Agent {
  name: string;          // e.g. "SARGE"
  personality: string;   // one-line voice — the "fun plane"
  avatarUrl: string;
}

export interface Cabinet {
  id: string;            // gameId
  hash: string;          // short decorative hash, derived from id
  slug: string;
  name: string;          // e.g. "coop-shooter"
  type: GameType;
  status: GameStatus;
  featured: boolean;
  keyArtUrl: string;
  description: string;
  agent: Agent;
  stakeAmount: number;   // $GITCADE per play
  poolSize: number;      // $GITCADE
  playersNow: number;
  builderHandle: string;
}

export interface Play {
  id: string;
  cabinetSlug: string;
  player: string;        // truncated 0x address
  result: 'won' | 'lost';
  amount: number;        // $GITCADE
  settledAt: number;     // unix seconds
}

export interface ArcadeStats {
  totalPool: number;
  cabinetsLive: number;
  playsToday: number;
  gitcadeBurned: number;
  holders: number;
}
