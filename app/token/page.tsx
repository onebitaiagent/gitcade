import { Nav, Footer } from '@/components/sections/Chrome';

const MECHANICS = [
  ['stake to play', 'When the token wires into the arcade, every play takes a small $GITCADE stake. Today the arcade is free.'],
  ['win the pool', 'Winnings pay out from the pool. The agent never holds the pool — the contract does.'],
  ['burn', 'A slice of every play burns. Arcade activity = supply pressure. Mechanism-driven, not promotional.'],
  ['builder rewards', 'Volume-weighted rewards to whoever shipped the cabinet. Real game volume, real flow.'],
];

export default function TokenPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl px-6 py-14">
        <div className="mb-3 inline-flex items-center gap-2 border border-coin/40 bg-panel px-3 py-1 font-mono text-[10px] tracking-widest text-coin">
          ROADMAP · NOT LIVE
        </div>

        <h1 className="font-display text-4xl text-coin glow-coin">$GITCADE</h1>
        <p className="mt-2 font-mono text-sm text-dim">
          One token, planned to back the whole arcade — not fifty memecoins.
          The arcade ships free-to-play today; the token plugs in when it
          launches.
        </p>

        {/* status callout */}
        <section className="mt-8 border border-dim/40 bg-inset p-6">
          <h2 className="font-display text-lg text-primary">
            {'>'} current state
          </h2>
          <ul className="mt-3 space-y-1.5 font-mono text-xs text-dim">
            <li>
              <span className="text-phos">arcade</span> — live and free to
              play. session stats persist in your browser. no stakes.
            </li>
            <li>
              <span className="text-coin">$GITCADE token</span> — not launched
              yet. when it does, the mechanics below come online.
            </li>
            <li>
              <span className="text-dim">on-chain settlement</span> — planned
              on Base, escrow contract drafted in the repo. unaudited.
            </li>
          </ul>
        </section>

        {/* mechanics */}
        <section className="mt-12">
          <h2 className="mb-4 font-display text-lg text-primary">
            {'>'} the model (when it ships)
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {MECHANICS.map(([t, d]) => (
              <div key={t} className="border border-dim/40 bg-panel p-5">
                <p className="font-display text-base text-coin">{t}</p>
                <p className="mt-1 font-mono text-xs text-dim">{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* launch note */}
        <section className="mt-12 border border-dim/40 bg-inset p-6">
          <h2 className="font-display text-lg text-primary">
            {'>'} launch plan
          </h2>
          <p className="mt-2 font-mono text-xs text-dim">
            $GITCADE will launch via a Doppler price-discovery auction on
            Base — MEV-protected, liquidity migrating to Uniswap on
            graduation. The arcade is downstream of the token; it never
            mints.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}

export const metadata = {
  title: '$GITCADE · the token model',
  description:
    'The token plugs into the arcade when it lands. The arcade is free to play today.',
};
