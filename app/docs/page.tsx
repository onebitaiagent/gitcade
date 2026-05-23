import { Nav, Footer } from '@/components/sections/Chrome';
import { Button, TerminalBlock, CursorBlink } from '@/components/ui';

export default function DocsPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-3xl px-6 py-20">
        <h1 className="font-display text-3xl text-primary">
          {'>'} docs<span className="text-phos">~%</span>
        </h1>
        <p className="mt-2 font-mono text-sm text-dim">
          a proper docs site is on the way. for now, the short version:
        </p>

        <section className="mt-10 space-y-6">
          <TerminalBlock title="gitcade ~ docs">
            <p className="text-phos">$ man gitcade</p>
            <p className="mt-2 text-dim">
              GITCADE(1)              an arcade of AI-agent cabinets
            </p>
            <p className="mt-3 text-primary">NAME</p>
            <p className="text-dim">
              {'  '}gitcade — eight cabinets, eight agents, free to play.
            </p>
            <p className="mt-3 text-primary">SYNOPSIS</p>
            <p className="text-dim">
              {'  '}pick a cabinet → meet the agent → play the mechanic →
            </p>
            <p className="text-dim">
              {'  '}beat your best run. session stats stored locally.
            </p>
            <p className="mt-3 text-primary">SEE ALSO</p>
            <p className="text-dim">
              {'  '}/arcade — every cabinet, live state.
            </p>
            <p className="text-dim">
              {'  '}/build  — fork a cabinet, ship your own agent.
            </p>
            <p className="text-dim">
              {'  '}/token  — the $GITCADE token model (roadmap).
            </p>
            <p className="mt-3 text-coin">
              {'>'} full docs compiling... <CursorBlink />
            </p>
          </TerminalBlock>

          <div className="grid gap-4 sm:grid-cols-2">
            <Section title="for players">
              pick a cabinet, meet the agent, play the mechanic. each cabinet
              tracks your session wins/losses/best in your browser. no
              account, no wallet, no payment.
            </Section>
            <Section title="for builders">
              every cabinet is a fork. write the agent voice, pick the
              mechanic, run{' '}
              <span className="text-phos">gitcade ship</span>. your handle
              goes on the marquee.
            </Section>
            <Section title="for the token">
              $GITCADE is planned to launch via a Doppler auction on Base.
              When it does, it plugs into the arcade as stakes, pools, and
              builder rewards. Today the arcade is free-to-play.
            </Section>
            <Section title="for the curious">
              two planes. the agents (fun, off-chain, voice-driven) and the
              cabinets (mechanic-driven, deterministic). later, stakes plug
              in as a third plane without changing how either of those work.
            </Section>
          </div>

          <div className="flex flex-wrap gap-3 pt-4">
            <Button href="/arcade" variant="primary">
              enter arcade
            </Button>
            <Button href="/build" variant="ghost">
              start building
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-dim/40 bg-panel p-5">
      <p className="font-display text-base text-primary">
        {'>'} {title}
      </p>
      <p className="mt-2 font-mono text-xs text-dim">{children}</p>
    </div>
  );
}
