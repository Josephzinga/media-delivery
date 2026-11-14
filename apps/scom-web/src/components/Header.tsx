'use client';

import { useState } from 'react';
import Link from 'next/link';
import { NAV_LINKS } from '@/lib/nav';

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-4 border-green bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-green bg-white font-display text-sm font-black">
            <span className="text-green">S</span>
            <span className="text-red">.com</span>
          </span>
          <span className="font-display text-xl font-black uppercase tracking-tight">SCOM</span>
        </Link>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Navigation principale">
          {NAV_LINKS.slice(1).map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-semibold text-ink/80 transition-colors hover:text-green"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/devis"
            className="rounded bg-yellow px-4 py-2 text-sm font-bold uppercase text-ink shadow-sm transition hover:brightness-95"
          >
            Demander un devis
          </Link>
        </nav>

        <button
          type="button"
          className="rounded p-2 lg:hidden"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-green-light bg-white px-4 py-3 lg:hidden" aria-label="Navigation mobile">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded px-2 py-2 font-semibold text-ink/80 hover:bg-green-light hover:text-green"
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/devis"
            onClick={() => setOpen(false)}
            className="mt-2 rounded bg-yellow px-4 py-2 text-center font-bold uppercase text-ink"
          >
            Demander un devis
          </Link>
        </nav>
      )}
    </header>
  );
}
