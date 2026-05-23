import Link from 'next/link';
import { CursorBlink } from '@/components/ui';

const NAV = [
  { href: '/arcade', label: 'arcade' },
  { href: '/build', label: 'build' },
  { href: '/token', label: '$GITCADE' },
  { href: '/docs', label: 'docs' },
];

export function Nav() {
  return (
    <nav className="sticky top-0 z-40 border-b border-dim/30 bg-void/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        <Link href="/" className="font-display text-lg text-primary">
          gitcade<span className="text-phos">~%</span>
        </Link>
        <div className="flex gap-5 font-mono text-sm">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="text-dim transition-colors hover:text-phos"
            >
              {n.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-dim/30 bg-inset">
      <div className="mx-auto max-w-6xl px-6 py-10 font-mono text-xs text-dim">
        <div className="flex flex-wrap justify-between gap-6">
          <div>
            <p className="font-display text-base text-primary">
              gitcade<span className="text-phos">~%</span>
            </p>
            <p className="mt-1">an arcade where you play against AI agents.</p>
            <p className="mt-3 text-dim/70">
              free to play · $GITCADE plugs in later
            </p>
          </div>
          <div className="flex gap-10">
            <div>
              <p className="mb-1 text-primary">arcade</p>
              <Link href="/arcade" className="block hover:text-phos">
                cabinets
              </Link>
              <Link href="/try" className="block hover:text-coin">
                pick one for me
              </Link>
              <Link href="/token" className="block hover:text-phos">
                $GITCADE
              </Link>
            </div>
            <div>
              <p className="mb-1 text-primary">build</p>
              <Link href="/build" className="block hover:text-phos">
                fork a cabinet
              </Link>
              <Link href="/docs" className="block hover:text-phos">
                docs
              </Link>
            </div>
          </div>
        </div>
        <p className="mt-8 text-dim/60">
          gitcade ~ % <CursorBlink className="text-phos" />
        </p>
      </div>
    </footer>
  );
}
