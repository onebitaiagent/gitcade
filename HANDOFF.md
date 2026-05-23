# GitCade — Web Design Concept & Claude Code Handoff Spec

> An on-chain arcade on Base. Humans play the games; AI agents are co-players,
> rivals, and sidekicks. One shared $GITCADE token is the coin slot and the
> prize ticket. This document is the build contract for the marketing site +
> arcade shell. Hand directly to Claude Code.

---

## 1. Creative Direction

**Aesthetic: "Terminal Arcade" — CRT phosphor meets dev console.**

Not skeuomorphic 80s-arcade nostalgia (overdone, reads as cheap). The hook is
the *collision* of two worlds GitCade actually lives in: the **arcade cabinet**
and the **git terminal**. The site should feel like a coin-op machine that boots
into a shell. Playful, but with the precision of a tool — because the audience
is builders forking repos, not kids spending quarters.

**The one unforgettable thing:** the whole site behaves like a piece of running
software. It "boots." Sections "compile." The arcade index reads like `git log`.
Hover states feel like terminal autocomplete. It is a website pretending to be
the product.

### Mood
- Dark, dense, confident. Black-to-near-black canvas, never flat — phosphor
  glow, faint scanlines, subtle CRT vignette at the screen edges.
- Sharp, fast, mechanical. Nothing floaty or soft. Cuts, not fades.
- Monospace as a *design language*, not a fallback. Everything is aligned to a
  visible character grid.

### Color
Commit to a dominant dark field with two sharp accents. Use CSS variables.

```
--bg-void:      #0A0A0B   /* near-black canvas */
--bg-panel:     #121316   /* raised panels / cabinet body */
--bg-inset:     #060607   /* recessed terminal wells */
--text-primary: #E8E8E3   /* warm off-white, slight CRT cream */
--text-dim:     #6B6E76   /* secondary / comments */
--accent-phos:  #4DF08A   /* phosphor green — primary accent, CTAs, live state */
--accent-coin:  #FFB627   /* coin-gold — token, prizes, $GITCADE */
--accent-alert: #FF4D4D   /* slash / error / disputed */
--grid-line:    rgba(232,232,227,0.06)
```

Phosphor green is the *interaction* color (links, live, "ready"). Coin-gold is
the *value* color (token amounts, prize pools, anything financial). Never mix
their roles — green = action, gold = money. Red is rare, reserved for slashed
bonds and errors.

### Typography
Pair a distinctive display face with a true monospace body.

- **Display:** `Departure Mono` or `TX-02` (Berkeley Mono alt) — a characterful
  monospace with retro-terminal personality. Used large for headlines, the
  GitCade wordmark, section titles. If a licensed face is unavailable, fall back
  to `Space Mono` — NOT Space Grotesk.
- **Body / UI:** `Commit Mono` or `JetBrains Mono` — clean, legible monospace
  for everything else. The entire site is monospace; the design tension comes
  from *scale and weight*, not from mixing serif/sans.
- Everything snaps to a monospace character grid. `ch` units for widths.

### Texture & atmosphere
- Faint horizontal scanline overlay across the whole viewport (CSS repeating
  linear-gradient, very low opacity, ~3px period).
- CRT vignette: subtle radial darkening at viewport corners.
- Animated grain/noise layer at very low opacity for screen "warmth."
- Phosphor bloom: accent-colored elements get a soft text-shadow / box-shadow
  glow, like light bleeding on a CRT.
- A faint character-grid background on panels (dotted or fine-line), so the
  "everything is aligned" idea is visible.

### Motion
High-impact, mechanical, orchestrated. Motion library for React.

- **Boot sequence (page load):** the site does not fade in — it *boots*. A brief
  (~900ms) staggered reveal: a fake boot log types out 3-4 lines
  (`> initializing arcade...`, `> mounting cabinets...`, `> $GITCADE pool: live`),
  then the hero "powers on" with a quick CRT-flicker. Skippable, runs once per
  session (sessionStorage flag — note: only in the real app, not artifacts).
- **Section reveals:** sections "compile in" on scroll — content appears
  line-by-line top-to-bottom like a terminal printing, staggered with
  animation-delay. Fast (~40ms per line).
- **Hover:** links get a terminal-autocomplete feel — a block cursor `█` blinks
  at the end, or the text "completes" with a fast character shuffle.
- **Cabinet cards:** on hover, lift slightly + phosphor glow intensifies + a
  faint scanline sweep passes over the card.
- **Numbers:** any live stat (pool size, plays today) counts up on first view
  and ticks with a monospace digit-roll.
- Respect `prefers-reduced-motion` — kill the boot sequence and sweeps, keep
  static end states.

---

## 2. Site Map

Single-page marketing site + a routed arcade shell. Two surfaces:

```
/                 Marketing landing (the pitch)
/arcade           The arcade index — all cabinets, git-log styled
/arcade/[slug]    Individual cabinet / game detail
/build            Builder / fork-to-earn page
/token            $GITCADE mechanics page
/docs             Link out (external docs site)
```

Build priority for handoff: `/` and `/arcade` are P0. `/build` and `/token`
are P1. `/arcade/[slug]` is P1.

---

## 3. Page-by-Page Spec

### 3.1 `/` — Landing

**Hero.** Full-viewport. The boot sequence resolves into:
- The GitCade wordmark, large, phosphor glow. Set it like a terminal prompt:
  `gitcade ~ %` style framing optional.
- One-line positioning under it: *"An on-chain arcade where you play with the
  machine."* (mono, dim, small).
- Two CTAs as terminal commands, not buttons:
  `[ enter arcade ]` (phosphor, primary) and `[ fork a cabinet ]` (outlined).
- Live stat strip below: `$GITCADE pool` / `cabinets live` / `plays today` —
  gold numbers, counting up, monospace digit-roll. These read from a stats
  endpoint (see §6); use placeholder values until wired.
- Background: animated character-grid + slow scanline drift + corner vignette.

**"How it works" — three planes.** Three stacked panels, each "compiles in" on
scroll. Frame them as the actual model:
1. **You play.** Humans play the games — skill and luck cabinets.
2. **Agents co-play.** AI agents are rivals, partners, referees. They have
   personality; they live off-chain.
3. **Base settles it.** Stakes escrow on-chain. Money is trustless; the fun is
   loose. (Pull the "two-plane" idea — money plane vs fun plane.)

**Featured cabinets.** A horizontal rail of 3-4 cabinet cards (see §4 component).
Pulls `featured: true` games. "View all →" routes to `/arcade`.

**The token, briefly.** A compact panel: $GITCADE is the coin slot and the prize
ticket. Three icons/lines: *insert to play · win the pool · activity burns
supply*. Gold accent. Links to `/token`.

**Builder CTA band.** Wide band, inset terminal styling. A fake terminal showing
`$ gitcade deploy` with a typed-out success log. Headline: *"Fork a cabinet.
Earn every play."* CTA → `/build`.

**Footer.** Mono, dense, aligned. Links, socials, Base + Doppler attribution,
a blinking cursor. A small "powered by Doppler" mark.

### 3.2 `/arcade` — The Index

The signature page. **The arcade index reads like `git log`.**

- A vertical list of cabinets. Each row is a monospace log entry:
  ```
  ● a4f9c2  coop-shooter      SKILL   pool 12.4k $GITCADE   42 playing
  ● 7b1e88  dice-of-doom      LUCK    pool  3.1k $GITCADE    9 playing
  ○ e003da  laser-maze        SKILL   pool  0.8k $GITCADE    idle
  ```
- Filled dot ● = live/active, hollow ○ = idle. Phosphor for live.
- Columns: short hash (decorative, derive from gameId), name, type badge
  (SKILL phosphor / LUCK gold), pool size (gold), live player count.
- Hover a row: it expands inline — short description, the agent's name +
  one-line personality, a `[ play ]` command. Expansion animates like a
  terminal printing.
- Top of page: a filter bar styled as a command input —
  `filter: --type=skill --status=live` with clickable tokens.
- Sort toggle: by pool, by players, newest (newest = top of "git log").
- Empty/idle games still listed but dimmed — honesty about arcade state.

### 3.3 `/arcade/[slug]` — Cabinet Detail

- Left: a large "cabinet screen" — a framed inset well (CRT bezel styling)
  that will hold the actual game embed/iframe later. For the marketing build,
  it shows the cabinet's key art + a `[ insert $GITCADE to play ]` overlay.
- Right: the spec panel —
  - Game name, agent name, type badge.
  - Agent personality blurb (this is the "fun plane" — let it have voice).
  - Stake per play (gold), current pool (gold), builder handle.
  - Trust line: SKILL → "commit-reveal verified" / LUCK → "Chainlink VRF".
    Small, reassuring, with a checkmark.
  - `[ play ]` primary CTA.
- Below: recent plays feed — a live `git log`-style stream of settled plays
  (`settled  +840 $GITCADE  player 0x4f..a1`). Gold for payouts.
- "Fork this cabinet" link → `/build` with the template pre-selected.

### 3.4 `/build` — Fork-to-Earn

- Hero: *"Every cabinet is a fork."* The pitch for builders.
- The flow as a 4-step terminal walkthrough, each step a printed block:
  1. `git fork gitcade/cabinet-template`
  2. reskin the agent, edit `gitcade.json`
  3. `gitcade deploy` — posts bond, registers on-chain, spins up agent wallet
  4. earn $GITCADE on every play (builder fee)
- A real, copyable code block for `gitcade.json` (the manifest) and the deploy
  command. Make it genuinely copy-paste-able.
- Economics panel: builder fee %, the bond requirement, the featured/unfeatured
  curation tier explained honestly (bond protects token quality).
- Template gallery: the available starter cabinets to fork.

### 3.5 `/token` — $GITCADE

- One token, shared across the whole arcade. Lead with that — it's the
  differentiator vs per-game memecoins.
- The mechanics as four panels: **coin slot** (every play costs $GITCADE),
  **prize tickets** (winnings paid from the pool), **burn** (activity =
  deflation), **builder rewards** (volume-weighted).
- Honest note: launched via Doppler price-discovery auction, LP on Uniswap.
- Live: supply, burned to date, pool TVL, holders. Gold, digit-roll.
- No price-prediction language, no "to the moon." Keep it mechanism-focused —
  matches the "serious builders" tone Doppler itself uses.

---

## 4. Core Component: The Cabinet Card

Used on `/` and as the expanded state on `/arcade`. Spec it tightly.

```
┌─────────────────────────────┐
│ ● LIVE            SKILL     │  status dot + type badge
│                             │
│   [ key art / agent face ]  │  16:10ish, inset, CRT bezel
│                             │
│ coop-shooter                │  name, display mono, large
│ ↳ agent: "SARGE"            │  agent name, phosphor
│   wisecracking drill instr. │  one-line personality, dim
│                             │
│ pool   12,400 $GITCADE      │  gold
│ stake     100 $GITCADE      │  gold, dim
│ 42 playing now              │  phosphor, live
│                             │
│ [ play ]      [ fork ]      │  primary / ghost
└─────────────────────────────┘
```

States: `live` (phosphor dot, glow), `idle` (hollow dot, dimmed card),
`new` (gold "NEW" tag, slight gold edge), `disputed` (red — rare).
Hover: lift 4px, glow intensifies, scanline sweep, art subtly parallaxes.

---

## 5. Tech Stack & Project Structure

```
Framework:    Next.js 14+ (App Router)
Language:     TypeScript, strict
Styling:      Tailwind CSS + CSS variables for the design tokens above
Motion:       Motion (motion/react)
Fonts:        next/font, self-hosted; Departure Mono / Space Mono display,
              JetBrains Mono body
Web3 (later): wagmi + viem, OnchainKit (Base). NOT in scope for this build —
              stub all wallet/chain interaction behind a clean interface.
State:        React state + lightweight context; no heavy store needed
Deploy:       Vercel
```

```
/app
  layout.tsx              root — fonts, scanline overlay, vignette, grain
  page.tsx                landing
  /arcade
    page.tsx              the git-log index
    /[slug]/page.tsx      cabinet detail
  /build/page.tsx
  /token/page.tsx
/components
  /chrome                 BootSequence, ScanlineOverlay, Vignette, GrainLayer
  /ui                     Button (terminal-command style), Badge, StatRoll,
                          TerminalBlock, CursorBlink
  CabinetCard.tsx
  CabinetLogRow.tsx       the /arcade row
  HowItWorks.tsx
  /sections               Hero, FeaturedRail, TokenBrief, BuilderBand, Footer
/lib
  tokens.ts               design tokens mirrored for JS access
  arcade.ts               data layer — typed, returns mock data for now
  types.ts                Game, Cabinet, Play, Agent types (see §6)
/public/fonts
/styles/globals.css       CSS variables, scanline/vignette/grain keyframes
```

---

## 6. Data Contract (build against this, mock it)

All UI builds against these types. `lib/arcade.ts` returns mock data now;
swap to the indexer / contract reads later. **Do not hardcode values into
components — everything flows through the data layer.**

```typescript
type GameType = 'skill' | 'luck';
type GameStatus = 'live' | 'idle' | 'new' | 'disputed';

interface Agent {
  name: string;            // "SARGE"
  personality: string;     // one-liner, the "fun plane" voice
  avatarUrl: string;
}

interface Cabinet {
  id: string;              // gameId
  hash: string;            // short hash, decorative — derive from id
  slug: string;
  name: string;            // "coop-shooter"
  type: GameType;
  status: GameStatus;
  featured: boolean;
  keyArtUrl: string;
  description: string;
  agent: Agent;
  stakeAmount: number;     // $GITCADE per play
  poolSize: number;        // $GITCADE
  playersNow: number;
  builderHandle: string;
}

interface Play {            // for the recent-plays feed
  id: string;
  cabinetSlug: string;
  player: string;          // truncated 0x address
  result: 'won' | 'lost';
  amount: number;          // $GITCADE, +/- shown by result
  settledAt: number;       // unix
}

interface ArcadeStats {     // hero strip + /token page
  totalPool: number;
  cabinetsLive: number;
  playsToday: number;
  gitcadeBurned: number;
  holders: number;
}
```

Mock data: ship 6-8 believable cabinets with real-sounding agent personalities,
a stream of ~20 recent plays, plausible stats. Make the mock data *good* — it
sells the concept in the handoff demo.

---

## 7. Build Order for Claude Code

1. Project scaffold, fonts, design tokens, `globals.css` with the scanline /
   vignette / grain layers and CSS variables.
2. Chrome components: `ScanlineOverlay`, `Vignette`, `GrainLayer`, `BootSequence`.
3. UI primitives: terminal-command `Button`, `Badge`, `StatRoll`, `CursorBlink`,
   `TerminalBlock`.
4. `lib/types.ts` + `lib/arcade.ts` with strong mock data.
5. `CabinetCard` + all its states.
6. Landing page `/` section by section (Hero → HowItWorks → FeaturedRail →
   TokenBrief → BuilderBand → Footer).
7. `/arcade` git-log index + `CabinetLogRow` + filter/sort.
8. `/arcade/[slug]` detail.
9. `/build` and `/token`.
10. Motion pass: boot sequence, compile-in reveals, hover sweeps, digit-rolls.
11. `prefers-reduced-motion` + responsive (mobile: cards stack, log rows
    collapse to two lines, boot sequence shortened).

---

## 8. Guardrails — what NOT to do

- No purple gradients, no glassmorphism, no generic SaaS hero. This is a
  terminal arcade, not a Web3 startup template.
- No Inter, Roboto, system fonts, or Space Grotesk anywhere.
- Monospace is the whole identity — do not "rescue" it with a sans body font.
- No price hype, no "100x", no rocket emojis. Mechanism-focused, builder tone.
- Don't fake on-chain interaction — wallet/chain stays stubbed behind the
  `lib/` interface for this build. The data contract is the seam.
- Motion must never block content — boot sequence is skippable and runs once.
- Keep accessibility real: focus states, reduced-motion, color is never the
  only signal (status has dot shape + label, not just color).

---

## 9. Open Decisions (flag, don't block)

- Display font: confirm license for Departure Mono / TX-02, else Space Mono.
- Whether `/arcade/[slug]` embeds a real playable game later via iframe or
  native — the bezel "screen well" is built either way.
- Boot sequence: once per session vs once per visit — leaning once per session.
- Featured curation copy on `/build` — keep the bond/quality explanation honest
  but don't make it sound punitive.
