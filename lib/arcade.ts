// Mock data layer. The ONLY place UI touches "data".
// Replace these function bodies with indexer / contract reads later.
// Component code stays untouched — that is the whole point of this seam.

import type { Cabinet, Play, ArcadeStats } from './types';

const CABINETS: Cabinet[] = [
  {
    id: '1',
    hash: 'a4f9c2',
    slug: 'coop-shooter',
    name: 'coop-shooter',
    type: 'skill',
    status: 'live',
    featured: true,
    keyArtUrl: '/art/coop-shooter.png',
    description:
      'Two-stick wave shooter. You hold the line; the agent flanks. Clear the wave together, split the pool. Wipe, and the house keeps it.',
    agent: {
      name: 'SARGE',
      personality: 'Wisecracking drill instructor who never stops narrating your mistakes.',
      avatarUrl: '/agents/sarge.png',
    },
    stakeAmount: 100,
    poolSize: 12400,
    playersNow: 0,
    builderHandle: '@deadpixel',
  },
  {
    id: '2',
    hash: '7b1e88',
    slug: 'dice-of-doom',
    name: 'dice-of-doom',
    type: 'luck',
    status: 'live',
    featured: true,
    keyArtUrl: '/art/dice-of-doom.png',
    description:
      'Pure VRF dice. Beat the agent\u2019s roll and take the pot. The agent talks a lot of trash for something that cannot influence the outcome.',
    agent: {
      name: 'ORACLE-9',
      personality: 'Smug fortune-teller convinced it controls the dice. It does not.',
      avatarUrl: '/agents/oracle9.png',
    },
    stakeAmount: 50,
    poolSize: 3100,
    playersNow: 0,
    builderHandle: '@rollwithit',
  },
  {
    id: '3',
    hash: 'e003da',
    slug: 'laser-maze',
    name: 'laser-maze',
    type: 'skill',
    status: 'live',
    featured: true,
    keyArtUrl: '/art/laser-maze.png',
    description:
      'Time-attack maze. The agent rebuilds the walls behind you every three seconds. Reach the core before it boxes you in.',
    agent: {
      name: 'WARDEN',
      personality: 'Coldly polite maze architect. Apologizes sincerely each time it traps you.',
      avatarUrl: '/agents/warden.png',
    },
    stakeAmount: 75,
    poolSize: 820,
    playersNow: 0,
    builderHandle: '@gridlock',
  },
  {
    id: '4',
    hash: 'c91f07',
    slug: 'bluff-engine',
    name: 'bluff-engine',
    type: 'skill',
    status: 'live',
    featured: false,
    keyArtUrl: '/art/bluff-engine.png',
    description:
      'Heads-up bluffing duel. Read the agent, get read back. Commit-reveal keeps every hand provably honest after the fact.',
    agent: {
      name: 'POKERFACE',
      personality: 'Says exactly one sentence per hand. It is never the true one.',
      avatarUrl: '/agents/pokerface.png',
    },
    stakeAmount: 120,
    poolSize: 5640,
    playersNow: 0,
    builderHandle: '@tellnothing',
  },
  {
    id: '5',
    hash: '2ad5b3',
    slug: 'orbit-runner',
    name: 'orbit-runner',
    type: 'skill',
    status: 'live',
    featured: false,
    keyArtUrl: '/art/orbit-runner.png',
    description:
      'Slingshot your ship through decaying orbits. The agent co-pilots, calling burns. Trust it or override it \u2014 your call, your fuel.',
    agent: {
      name: 'COMET',
      personality: 'Over-caffeinated co-pilot that treats every maneuver as a personal emergency.',
      avatarUrl: '/agents/comet.png',
    },
    stakeAmount: 60,
    poolSize: 240,
    playersNow: 0,
    builderHandle: '@deltavee',
  },
  {
    id: '6',
    hash: 'f7c410',
    slug: 'loot-gacha',
    name: 'loot-gacha',
    type: 'luck',
    status: 'live',
    featured: false,
    keyArtUrl: '/art/loot-gacha.png',
    description:
      'Pull the crate. VRF decides the tier. The agent appraises your haul with the enthusiasm of a bored pawnbroker.',
    agent: {
      name: 'APPRAISER',
      personality: 'Unimpressed loot expert. Has seen every drop and respects none of them.',
      avatarUrl: '/agents/appraiser.png',
    },
    stakeAmount: 40,
    poolSize: 1980,
    playersNow: 0,
    builderHandle: '@cratesup',
  },
  {
    id: '7',
    hash: '8e1620',
    slug: 'echo-chamber',
    name: 'echo-chamber',
    type: 'skill',
    status: 'live',
    featured: false,
    keyArtUrl: '/art/echo-chamber.png',
    description:
      'Memory duel. The agent plays a pattern; you echo it back, longer each round. First to break the chain loses the pool.',
    agent: {
      name: 'MIMIC',
      personality: 'Repeats your last word back at you. Insists this counts as conversation.',
      avatarUrl: '/agents/mimic.png',
    },
    stakeAmount: 55,
    poolSize: 410,
    playersNow: 0,
    builderHandle: '@recall',
  },
  {
    id: '8',
    hash: 'b30d9e',
    slug: 'pit-crew',
    name: 'pit-crew',
    type: 'skill',
    status: 'live',
    featured: false,
    keyArtUrl: '/art/pit-crew.png',
    description:
      'Co-op timing game. You and the agent swap tires against the clock. One blown sequence and the run is scrapped.',
    agent: {
      name: 'GREASE',
      personality: 'Veteran mechanic who communicates entirely in countdowns and disappointed sighs.',
      avatarUrl: '/agents/grease.png',
    },
    stakeAmount: 80,
    poolSize: 2750,
    playersNow: 0,
    builderHandle: '@boxbox',
  },
];

const RECENT_PLAYS: Play[] = [
  { id: 'p1', cabinetSlug: 'coop-shooter', player: '0x4f..a1', result: 'won', amount: 840, settledAt: Date.now() / 1000 - 40 },
  { id: 'p2', cabinetSlug: 'dice-of-doom', player: '0x9c..7e', result: 'lost', amount: 50, settledAt: Date.now() / 1000 - 95 },
  { id: 'p3', cabinetSlug: 'bluff-engine', player: '0x21..04', result: 'won', amount: 1010, settledAt: Date.now() / 1000 - 160 },
  { id: 'p4', cabinetSlug: 'loot-gacha', player: '0xb7..d2', result: 'won', amount: 320, settledAt: Date.now() / 1000 - 220 },
  { id: 'p5', cabinetSlug: 'coop-shooter', player: '0x3e..ff', result: 'lost', amount: 100, settledAt: Date.now() / 1000 - 280 },
  { id: 'p6', cabinetSlug: 'laser-maze', player: '0x88..1b', result: 'won', amount: 600, settledAt: Date.now() / 1000 - 355 },
  { id: 'p7', cabinetSlug: 'dice-of-doom', player: '0xa0..9d', result: 'won', amount: 95, settledAt: Date.now() / 1000 - 410 },
  { id: 'p8', cabinetSlug: 'pit-crew', player: '0x6d..3c', result: 'lost', amount: 80, settledAt: Date.now() / 1000 - 480 },
  { id: 'p9', cabinetSlug: 'bluff-engine', player: '0xcf..52', result: 'won', amount: 940, settledAt: Date.now() / 1000 - 540 },
  { id: 'p10', cabinetSlug: 'loot-gacha', player: '0x12..e8', result: 'lost', amount: 40, settledAt: Date.now() / 1000 - 600 },
];

// Zeroed at launch. Wire to real telemetry when tracking lands.
const STATS: ArcadeStats = {
  totalPool: 0,
  cabinetsLive: 0,
  playsToday: 0,
  gitcadeBurned: 0,
  holders: 0,
};

// --- Public data API ------------------------------------------------------

export async function getCabinets(): Promise<Cabinet[]> {
  return CABINETS;
}

export async function getFeaturedCabinets(): Promise<Cabinet[]> {
  return CABINETS.filter((c) => c.featured);
}

export async function getCabinet(slug: string): Promise<Cabinet | undefined> {
  return CABINETS.find((c) => c.slug === slug);
}

export async function getCabinetSlugs(): Promise<string[]> {
  return CABINETS.map((c) => c.slug);
}

export async function getRecentPlays(cabinetSlug?: string): Promise<Play[]> {
  return cabinetSlug
    ? RECENT_PLAYS.filter((p) => p.cabinetSlug === cabinetSlug)
    : RECENT_PLAYS;
}

export async function getArcadeStats(): Promise<ArcadeStats> {
  return STATS;
}
