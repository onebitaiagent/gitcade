import { Nav, Footer } from '@/components/sections/Chrome';
import { Button, TerminalBlock, CursorBlink } from '@/components/ui';
import { CabinetCard } from '@/components/CabinetCard';
import { getFeaturedCabinets } from '@/lib/arcade';

const PERKS = [
  ['no signup', 'tap a cabinet, play. no wallet, no account, no email.'],
  ['no top-up', 'every cabinet is free. session stats stored in your browser.'],
  ['real agents', 'each cabinet has its own AI agent with its own voice and tactics.'],
];

export default async function TryPage() {
  const featured = await getFeaturedCabinets();
  const first = featured[0];

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl px-6 py-14">
        <h1 className="font-display text-4xl text-coin glow-coin">
          {'>'} pick one for me
        </h1>
        <p className="mt-2 font-mono text-sm text-dim">
          shortest path into the arcade. tap a cabinet, beat the agent.
        </p>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {PERKS.map(([t, d]) => (
            <div key={t} className="border border-coin/40 bg-panel p-5">
              <p className="font-display text-sm text-coin">{t}</p>
              <p className="mt-1 font-mono text-xs text-dim">{d}</p>
            </div>
          ))}
        </section>

        <section className="mt-10 grid gap-6 md:grid-cols-[1.2fr_1fr] md:items-start">
          <TerminalBlock title="gitcade ~ start">
            <p className="text-dim">$ gitcade play --any</p>
            <p className="text-phos">{'>'} picking a cabinet ............ ok</p>
            <p className="text-phos">{'>'} waking the agent .............. ok</p>
            <p className="text-phos">{'>'} session stats reset for run ... ok</p>
            <p className="text-coin">
              {'>'} cabinet is live below. <CursorBlink />
            </p>
          </TerminalBlock>

          <div className="border border-dim/40 bg-inset p-5">
            <p className="font-mono text-xs text-dim">the rules</p>
            <ul className="mt-2 space-y-1.5 font-mono text-xs text-dim">
              <li>
                <span className="text-primary">·</span> 8 cabinets, 8 agents.
                pick whichever vibe matches you today.
              </li>
              <li>
                <span className="text-primary">·</span> session wins, losses,
                and best runs are saved per cabinet — only in this browser.
              </li>
              <li>
                <span className="text-primary">·</span> no payment, no
                accounts, no chain. just play.
              </li>
              <li>
                <span className="text-primary">·</span> the $GITCADE token will
                add real stakes later, on a separate surface.
              </li>
            </ul>
          </div>
        </section>

        {first && (
          <section className="mt-12">
            <div className="mb-3 flex items-end justify-between">
              <h2 className="font-display text-lg text-primary">
                {'>'} we picked these for you
              </h2>
              <Button href="/arcade" variant="ghost">
                browse all
              </Button>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featured.slice(0, 3).map((c) => (
                <CabinetCard key={c.id} cabinet={c} />
              ))}
            </div>
            <p className="mt-4 font-mono text-[11px] text-dim">
              tap any cabinet to open it. the game runs in the screen well.
            </p>
          </section>
        )}

        <section className="mt-14 border border-coin/40 bg-panel p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg text-coin">
                {'>'} ready when you are
              </h2>
              <p className="mt-1 font-mono text-xs text-dim">
                free to play. no account. just open a cabinet.
              </p>
            </div>
            <div className="flex gap-3">
              <Button href="/arcade" variant="coin">
                pick a cabinet
              </Button>
              <Button href="/token" variant="ghost">
                what about the token?
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export const metadata = {
  title: 'try gitcade — pick a cabinet, beat the agent',
  description:
    'Free-to-play AI agent arcade. No wallet, no signup. Eight cabinets, eight agents.',
};
