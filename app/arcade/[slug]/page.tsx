import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Nav, Footer } from '@/components/sections/Chrome';
import { Button, TypeBadge, StatusDot } from '@/components/ui';
import { GameWell } from '@/components/games/GameWell';
import { isPlayable } from '@/lib/playable';
import { getCabinet, getCabinetSlugs } from '@/lib/arcade';

export async function generateStaticParams() {
  const slugs = await getCabinetSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function CabinetPage({
  params,
}: {
  params: { slug: string };
}) {
  const cabinet = await getCabinet(params.slug);
  if (!cabinet) notFound();

  const playable = isPlayable(cabinet.slug);

  return (
    <>
      <Nav />
      <main className="mx-auto max-w-6xl px-6 py-12">
        <Link
          href="/arcade"
          className="font-mono text-xs text-dim hover:text-phos"
        >
          ← back to arcade
        </Link>

        <div className="mt-4 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* screen well */}
          <div className="border border-dim/50 bg-inset p-3">
            <GameWell cabinet={cabinet} />
            {playable && (
              <p className="mt-2 font-mono text-[10px] text-dim">
                {'>'} free to play · session wins/losses are stored locally
              </p>
            )}
          </div>

          {/* spec panel */}
          <div className="border border-dim/50 bg-panel p-5">
            <div className="flex items-center justify-between">
              <h1 className="font-display text-2xl text-primary">
                {cabinet.name}
              </h1>
              <TypeBadge type={cabinet.type} />
            </div>
            <p className="mt-1 flex items-center gap-2 font-mono text-xs">
              <StatusDot status={cabinet.status} />
              <span className="text-phos">
                agent &quot;{cabinet.agent.name}&quot;
              </span>
            </p>
            <p className="mt-2 font-mono text-xs text-dim">
              {cabinet.agent.personality}
            </p>
            <p className="mt-3 font-mono text-xs text-dim">
              {cabinet.description}
            </p>

            <dl className="mt-4 space-y-1 border-t border-dim/30 pt-4 font-mono text-xs">
              <Row label="cost">
                <span className="text-phos">free to play</span>
              </Row>
              <Row label="type">
                <span className="text-dim">{cabinet.type}</span>
              </Row>
              <Row label="builder">
                <span className="text-dim">{cabinet.builderHandle}</span>
              </Row>
            </dl>

            <p className="mt-4 font-mono text-[11px] text-dim">
              {'>'} the agent runs the cabinet · the cabinet runs in your browser
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              {playable ? (
                <span className="font-mono text-xs text-phos">
                  {'>'} game is live in the well →
                </span>
              ) : (
                <Button variant="primary">play</Button>
              )}
              <Button href="/build" variant="ghost">
                fork this cabinet
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex justify-between">
      <dt className="text-dim">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
