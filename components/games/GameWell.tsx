import type { Cabinet } from '@/lib/types';
import { isPlayable } from '@/lib/playable';
import { DiceOfDoom } from './DiceOfDoom';
import { LaserMaze } from './LaserMaze';
import { LootGacha } from './LootGacha';
import { EchoChamber } from './EchoChamber';
import { CoopShooter } from './CoopShooter';
import { BluffEngine } from './BluffEngine';
import { OrbitRunner } from './OrbitRunner';
import { PitCrew } from './PitCrew';

type GameComp = (props: { cabinet: Cabinet }) => JSX.Element;

const GAMES: Record<string, GameComp> = {
  'dice-of-doom': DiceOfDoom,
  'laser-maze': LaserMaze,
  'loot-gacha': LootGacha,
  'echo-chamber': EchoChamber,
  'coop-shooter': CoopShooter,
  'bluff-engine': BluffEngine,
  'orbit-runner': OrbitRunner,
  'pit-crew': PitCrew,
};

export { isPlayable };

export function GameWell({ cabinet }: { cabinet: Cabinet }) {
  const Game = GAMES[cabinet.slug];

  if (Game) {
    return (
      <div className="relative aspect-[16/10] border border-dim/40 bg-inset">
        <span className="absolute right-2 top-2 z-10 font-mono text-[10px] tracking-widest text-coin">
          DEMO MODE
        </span>
        <Game cabinet={cabinet} />
      </div>
    );
  }

  return (
    <div className="relative flex aspect-[16/10] items-center justify-center border border-dim/40 bg-charcoal-grid">
      <div className="text-center font-mono text-xs">
        <p className="text-dim">{cabinet.hash} · key art</p>
        <p className="mt-2 text-[10px] text-dim/70">
          {'>'} playable demo not yet wired
        </p>
      </div>
    </div>
  );
}
