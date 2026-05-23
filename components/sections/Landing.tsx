import { getFeaturedCabinets, getCabinets } from '@/lib/arcade';
import { CabinetCard } from '@/components/CabinetCard';
import { Button, StatRoll, TerminalBlock, CursorBlink } from '@/components/ui';

/* --- Hero ----------------------------------------------------------------- */
export async function Hero() {
  const cabinets = await getCabinets();
  const skillCount = cabinets.filter((c) => c.type === 'skill').length;
  const luckCount = cabinets.filter((c) => c.type === 'luck').length;
  return (
    <section className="relative overflow-hidden border-b border-dim/30">
      <div className="absolute inset-0 bg-charcoal-grid opacity-40" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-6 py-28 text-center">
        <h1 className="font-display text-5xl text-primary glow-phos sm:text-7xl">
          gitcade
        </h1>
        <p className="mt-4 font-mono text-sm text-dim">
          an arcade where every cabinet is a different AI agent.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button href="/try" variant="coin">
            pick one for me
          </Button>
          <Button href="/arcade" variant="primary">
            enter arcade
          </Button>
          <Button href="/build" variant="ghost">
            fork a cabinet
          </Button>
        </div>
        <p className="mt-3 font-mono text-[11px] text-dim">
          free to play · no wallet · no signup
        </p>

        <div className="mx-auto mt-14 grid max-w-2xl grid-cols-3 gap-4 font-mono text-xs">
          <Stat label="cabinets live" value={cabinets.length} />
          <Stat label="skill" value={skillCount} />
          <Stat label="luck" value={luckCount} gold />
        </div>
      </div>
    </section>
  );
}

function Stat({
  label,
  value,
  suffix = '',
  gold = false,
}: {
  label: string;
  value: number;
  suffix?: string;
  gold?: boolean;
}) {
  return (
    <div className="border border-dim/40 bg-panel py-3">
      <p
        className={`text-lg ${
          gold ? 'text-coin glow-coin' : 'text-phos glow-phos'
        }`}
      >
        <StatRoll value={value} suffix={suffix} />
      </p>
      <p className="mt-0.5 text-dim">{label}</p>
    </div>
  );
}

/* --- HowItWorks ----------------------------------------------------------- */
const PLANES = [
  {
    n: '01',
    title: 'pick a cabinet',
    body: 'Eight cabinets, eight agents — each with a voice, a mechanic, and an opinion of you. Skill or luck.',
  },
  {
    n: '02',
    title: 'play the agent',
    body: 'Roll dice against ORACLE-9. Escape WARDEN. Read POKERFACE. The agent has personality. Use it against them.',
  },
  {
    n: '03',
    title: 'beat your best',
    body: 'Session wins, losses, and best runs are tracked per cabinet. No money. No accounts. Just play.',
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="mb-8 font-display text-2xl text-primary">
        {'>'} how it works
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        {PLANES.map((p) => (
          <div key={p.n} className="border border-dim/40 bg-panel p-5">
            <p className="font-mono text-xs text-phos">{p.n}</p>
            <h3 className="mt-1 font-display text-lg text-primary">
              {p.title}
            </h3>
            <p className="mt-2 font-mono text-xs text-dim">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* --- FeaturedRail --------------------------------------------------------- */
export async function FeaturedRail() {
  const cabinets = await getFeaturedCabinets();
  return (
    <section className="mx-auto max-w-6xl px-6 py-10">
      <div className="mb-6 flex items-end justify-between">
        <h2 className="font-display text-2xl text-primary">
          {'>'} featured cabinets
        </h2>
        <Button href="/arcade" variant="ghost">
          view all
        </Button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cabinets.map((c) => (
          <CabinetCard key={c.id} cabinet={c} />
        ))}
      </div>
    </section>
  );
}

/* --- TokenBrief — kept as roadmap pitch, NOT a current claim. ------------- */
export function TokenBrief() {
  const items = [
    ['shared token', 'one $GITCADE across every cabinet — not fifty memecoins.'],
    ['stake & pool', 'real plays, real winnings — when the token wires into the arcade.'],
    ['burn & rewards', 'a slice of every play burns; builders earn on volume.'],
  ];
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <div className="border border-coin/40 bg-panel p-8">
        <div className="mb-2 flex items-center gap-2">
          <span className="font-mono text-[10px] tracking-widest text-coin">
            ROADMAP
          </span>
          <span className="font-mono text-[10px] text-dim">
            // arcade is free to play today
          </span>
        </div>
        <h2 className="font-display text-2xl text-coin glow-coin">
          {'>'} $GITCADE · the token, when it lands.
        </h2>
        <p className="mt-2 font-mono text-sm text-dim">
          The arcade ships free-to-play. When the token launches, it plugs in
          here: stakes, pools, builder rewards. One token, one flywheel —
          not fifty memecoins.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {items.map(([t, d]) => (
            <div key={t} className="border border-dim/40 bg-inset p-4">
              <p className="font-display text-sm text-coin">{t}</p>
              <p className="mt-1 font-mono text-xs text-dim">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <Button href="/token" variant="ghost">
            read the token model
          </Button>
        </div>
      </div>
    </section>
  );
}

/* --- BuilderBand ---------------------------------------------------------- */
export function BuilderBand() {
  return (
    <section className="border-y border-dim/30 bg-inset">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-16 md:grid-cols-2 md:items-center">
        <div>
          <h2 className="font-display text-3xl text-primary">
            fork a cabinet.
            <br />
            <span className="text-phos glow-phos">ship an agent.</span>
          </h2>
          <p className="mt-3 font-mono text-sm text-dim">
            Every cabinet is a fork. Write the agent&apos;s voice, pick the
            mechanic, ship. Your name goes on the marquee. Token-based builder
            rewards arrive when the token does.
          </p>
          <div className="mt-5">
            <Button href="/build" variant="primary">
              start building
            </Button>
          </div>
        </div>
        <TerminalBlock title="gitcade ~ ship">
          <p className="text-dim">$ git fork gitcade/cabinet-template</p>
          <p className="text-dim">$ gitcade ship</p>
          <p className="text-phos">{'>'} validating manifest ....... ok</p>
          <p className="text-phos">{'>'} packaging agent ............ ok</p>
          <p className="text-phos">{'>'} cabinet registered ......... ok</p>
          <p className="text-coin">
            {'>'} cabinet live. play it: gitcade.com/arcade/your-slug <CursorBlink />
          </p>
        </TerminalBlock>
      </div>
    </section>
  );
}
