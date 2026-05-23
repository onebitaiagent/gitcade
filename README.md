# GitCade

An on-chain arcade on Base. Humans play the games; AI agents are co-players,
rivals, and referees. One shared **$GITCADE** token is the coin slot and the
prize ticket.

This repo is a **working Next.js 14 starter** — the marketing site + arcade
shell, built to spec. Hand to Claude Code to extend.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
```

## What's built

- `/`            landing — hero with boot sequence, how-it-works, featured rail, token brief, builder band
- `/arcade`      the git-log styled cabinet index, client-side filter + sort
- `/arcade/[slug]` cabinet detail — screen well, spec panel, recent-plays feed
- `/build`       fork-to-earn flow, manifest + deploy terminals, economics
- `/token`       $GITCADE mechanics + live stats

Aesthetic: **"Terminal Arcade"** — CRT phosphor meets dev console. Dark, all
monospace, scanlines + vignette + grain, phosphor-green = action, coin-gold =
money. Full creative + implementation spec in `HANDOFF.md`.

## Architecture — the important part

**Everything flows through `lib/arcade.ts`.** It returns mock data today.
Components never touch data directly — they call the typed functions in that
file. To go live, swap those function bodies for indexer / contract reads.
**Component code does not change.** That seam is the whole design.

```
lib/types.ts   — the data contract (Cabinet, Play, Agent, ArcadeStats)
lib/arcade.ts  — mock data + the public data API (THE SEAM)
```

## Not in scope (deliberately stubbed)

- Wallet / chain interaction — no wagmi/viem/OnchainKit yet. Add it behind the
  `lib/` interface so the UI stays untouched.
- Self-hosted display font — currently Space Mono via next/font. Swap for
  Departure Mono / TX-02 when licensed (see HANDOFF §1, §9).
- Key art / agent avatars — `keyArtUrl` / `avatarUrl` point at `/art` and
  `/agents`; the screen wells render a placeholder until assets exist.
- Real games in the cabinet screen well — the CRT bezel is built; embed later.

## Next steps for Claude Code

1. Motion pass — wire `motion/react`: boot already types; add compile-in
   section reveals on scroll and the hover scanline sweep polish.
2. Drop in real key art + agent avatars under `public/art` and `public/agents`.
3. Add the Web3 layer behind `lib/arcade.ts` — keep the function signatures.
4. Build `/docs` or wire it to the external docs site.
5. Responsive QA pass — cabinet cards stack, log rows collapse on mobile.

## Contract

`contracts_GitCadeArcade.sol` — the escrow contract (hybrid trust: VRF for luck
games, commit-reveal for skill games). Reference draft, unaudited. The site's
data contract mirrors its on-chain shape.
