import Link from 'next/link';
import type { PublicSettings } from '@/lib/types';
import { NAV_LINKS } from '@/lib/nav';
import { NewsletterForm } from './NewsletterForm';

export function Footer({ settings }: { settings: PublicSettings }) {
  return (
    <footer className="mt-16 bg-green-dark text-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-4">
        <div>
          <p className="font-display text-2xl font-black uppercase">
            <span className="text-white">S</span>
            <span className="text-yellow">.com</span>
          </p>
          <p className="mt-1 text-sm italic text-white/80">{settings.slogan}</p>
          <p className="mt-4 text-sm text-white/70">
            Agence de communication globale et production multimédia – Bamako, Mali.
          </p>
        </div>

        <nav aria-label="Plan du site">
          <p className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-yellow">Navigation</p>
          <ul className="space-y-2 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-white/80 hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <p className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-yellow">Contact</p>
          <ul className="space-y-2 text-sm text-white/80">
            {settings.phones.map((p) => (
              <li key={p}>
                <a href={`tel:${p.replace(/\s/g, '')}`} className="hover:text-white">{p}</a>
              </li>
            ))}
            <li>
              <a href={`mailto:${settings.email}`} className="break-all hover:text-white">{settings.email}</a>
            </li>
            <li>{settings.address}</li>
          </ul>
          <div className="mt-4 flex gap-3">
            {settings.socials.facebook && (
              <a href={settings.socials.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="rounded-full bg-white/10 p-2 hover:bg-white/20">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.7c0-.9.3-1.6 1.6-1.6h1.6V3.1C16.4 3 15.4 3 14.3 3c-2.4 0-4 1.5-4 4.2v2.6H7.5V13h2.8v8h3.2z"/></svg>
              </a>
            )}
            {settings.socials.tiktok && (
              <a href={settings.socials.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="rounded-full bg-white/10 p-2 hover:bg-white/20">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M16.6 3c.4 2.1 1.8 3.5 4 3.7v3c-1.6 0-3-.5-4-1.3v6.9c0 3.4-2.5 5.7-5.7 5.7A5.4 5.4 0 0 1 5.4 15c0-3.2 2.7-5.5 6-5.3v3.1a2.8 2.8 0 0 0-1-.2 2.5 2.5 0 0 0-2.5 2.4 2.5 2.5 0 0 0 2.5 2.5c1.5 0 2.6-1.1 2.6-2.9V3h2.6z"/></svg>
              </a>
            )}
            {settings.socials.youtube && (
              <a href={settings.socials.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="rounded-full bg-white/10 p-2 hover:bg-white/20">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3L10 15z"/></svg>
              </a>
            )}
          </div>
        </div>

        <div>
          <p className="mb-3 font-display text-sm font-bold uppercase tracking-wide text-yellow">Newsletter</p>
          <p className="mb-3 text-sm text-white/80">Recevez nos nouveaux appels d’offres par email.</p>
          <NewsletterForm />
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/60 md:flex-row">
          <p>© {new Date().getFullYear()} {settings.agencyName} — Tous droits réservés{settings.rccm ? ` · RCCM ${settings.rccm}` : ''}</p>
          <div className="flex gap-4">
            <Link href="/mentions-legales" className="hover:text-white">Mentions légales</Link>
            <Link href="/politique-confidentialite" className="hover:text-white">Politique de confidentialité</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
