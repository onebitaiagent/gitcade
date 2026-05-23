// Slug → playable-demo presence. Lives in lib/ (not components/games)
// so the arcade-index bundle can check without importing game code.

export const PLAYABLE_SLUGS = new Set<string>([
  'dice-of-doom',
  'laser-maze',
  'loot-gacha',
  'echo-chamber',
  'coop-shooter',
  'bluff-engine',
  'orbit-runner',
  'pit-crew',
]);

export function isPlayable(slug: string): boolean {
  return PLAYABLE_SLUGS.has(slug);
}
