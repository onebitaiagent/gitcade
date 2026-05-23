import { Nav, Footer } from '@/components/sections/Chrome';
import { Button, TerminalBlock, CursorBlink } from '@/components/ui';

const STEPS = [
  ['01', 'git fork gitcade/cabinet-template', 'Fork a starter cabinet — the agent voice, mechanic skeleton, and manifest.'],
  ['02', 'edit gitcade.json', 'Write your agent. Pick skill or luck. The manifest is the config.'],
  ['03', 'gitcade ship', 'Validates the manifest, packages the cabinet, registers it in the arcade.'],
  ['04', 'play it', 'Your cabinet lives at /arcade/your-slug, free to play, your name on the marquee.'],
];

const MANIFEST = `{
  "name": "my-cabinet",
  "type": "skill",
  "agent": {
    "name": "ROOK",
    "personality": "Terse chess-bot that respects no one.",
    "lines": {
      "idle":  ["your move.", "I have seen this opening. twice today."],
      "win":   ["a sensible result."],
      "loss":  ["a temporary embarrassment."]
    }
  },
  "builderHandle": "@you"
}`;

export default function BuildPage() {
  return (
    <>
      <Nav />
      <main className="mx-auto max-w-5xl px-6 py-14">
        <div className="mb-3 inline-flex items-center gap-2 border border-coin/40 bg-panel px-3 py-1 font-mono text-[10px] tracking-widest text-coin">
          ROADMAP · BUILDER CLI IN DEVELOPMENT
        </div>
        <h1 className="font-display text-4xl text-primary">
          every cabinet is a <span className="text-phos glow-phos">fork</span>.
        </h1>
        <p className="mt-2 font-mono text-sm text-dim">
          The build flow below previews how it will work. Today, cabinets are
          added by hand in the repo. The{' '}
          <span className="text-coin">gitcade ship</span> CLI lands alongside
          the public builder template.
        </p>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {STEPS.map(([n, cmd, body]) => (
            <div key={n} className="border border-dim/40 bg-panel p-5">
              <p className="font-mono text-xs text-phos">{n}</p>
              <p className="mt-1 font-mono text-sm text-primary">{cmd}</p>
              <p className="mt-2 font-mono text-xs text-dim">{body}</p>
            </div>
          ))}
        </div>

        <section className="mt-12 grid gap-6 md:grid-cols-2">
          <div>
            <h2 className="mb-3 font-display text-lg text-primary">
              {'>'} the manifest
            </h2>
            <TerminalBlock title="gitcade.json">
              <pre className="whitespace-pre text-dim">{MANIFEST}</pre>
            </TerminalBlock>
          </div>
          <div>
            <h2 className="mb-3 font-display text-lg text-primary">
              {'>'} ship
            </h2>
            <TerminalBlock title="gitcade ~ ship">
              <p className="text-dim">$ gitcade ship</p>
              <p className="text-phos">{'>'} validating manifest ....... ok</p>
              <p className="text-phos">{'>'} packaging cabinet .......... ok</p>
              <p className="text-phos">{'>'} registering in arcade ...... ok</p>
              <p className="text-coin">
                {'>'} cabinet live <CursorBlink />
              </p>
            </TerminalBlock>
          </div>
        </section>

        <section className="mt-12 border border-coin/40 bg-panel p-6">
          <h2 className="font-display text-lg text-coin">
            {'>'} what builders get
          </h2>
          <ul className="mt-3 space-y-1.5 font-mono text-xs text-dim">
            <li>
              <span className="text-coin">marquee</span> — your cabinet name
              and handle appear on every play of your cabinet.
            </li>
            <li>
              <span className="text-coin">player count</span> — sessions
              against your agent show up in the arcade index.
            </li>
            <li>
              <span className="text-coin">later: builder rewards</span> — when
              $GITCADE wires into the arcade, volume-weighted rewards flow to
              cabinet builders. Not live yet — see <a href="/token" className="underline hover:text-primary">/token</a>.
            </li>
          </ul>
          <div className="mt-5">
            <Button href="/docs" variant="primary">
              read the builder docs
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
