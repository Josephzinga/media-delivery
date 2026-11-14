import type { Metadata } from 'next';
import { apiGet } from '@/lib/api';
import type { PublicSettings } from '@/lib/types';
import { DEFAULT_SETTINGS } from '@/lib/defaults';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contactez SCOM à Bamako : téléphone, WhatsApp, email, ou via le formulaire en ligne.',
};

export default async function ContactPage() {
  const settings = (await apiGet<PublicSettings>('/public/settings', ['settings'], 3600)) ?? DEFAULT_SETTINGS;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <p className="mb-1 text-sm font-bold uppercase tracking-widest text-green">Contact</p>
      <h1 className="mb-10 font-display text-3xl font-black uppercase md:text-4xl">Parlons de votre projet</h1>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="mb-4 font-display text-lg font-extrabold uppercase text-green">Envoyez-nous un message</h2>
          <ContactForm />
        </div>

        <div className="space-y-6">
          <div className="rounded-lg bg-green-light/50 p-6">
            <h2 className="mb-3 font-display text-lg font-extrabold uppercase text-green">Nos coordonnées</h2>
            <ul className="space-y-2 text-sm font-medium text-ink/80">
              {settings.phones.map((p) => (
                <li key={p}>
                  Tél. : <a href={`tel:${p.replace(/\s/g, '')}`} className="font-bold text-green hover:underline">{p}</a>
                </li>
              ))}
              <li>
                Email : <a href={`mailto:${settings.email}`} className="font-bold text-green hover:underline">{settings.email}</a>
              </li>
              <li>Adresse : {settings.address}</li>
              <li>
                Facebook :{' '}
                <a href={settings.socials.facebook ?? '#'} target="_blank" rel="noopener noreferrer" className="font-bold text-green hover:underline">
                  /SCOMAGENCE
                </a>
              </li>
            </ul>
          </div>

          {/* Carte OpenStreetMap (sans clé API). Ajuster bbox/marker sur l'adresse exacte. */}
          <div className="overflow-hidden rounded-lg border border-green-light">
            <iframe
              title="Carte — SCOM, Kalaban Coura, Bamako"
              src="https://www.openstreetmap.org/export/embed.html?bbox=-8.06%2C12.58%2C-7.97%2C12.66&layer=mapnik&marker=12.618%2C-8.015"
              loading="lazy"
              className="h-72 w-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
