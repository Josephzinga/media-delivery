'use client';

import { useState } from 'react';
import type { PublicService } from '@/lib/types';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
type State = 'idle' | 'sending' | 'sent' | 'error';

const inputClass =
  'w-full rounded border border-green-light px-3 py-2.5 text-sm focus:border-green focus:outline-none focus:ring-1 focus:ring-green';

export function QuoteForm({
  services,
  initialService,
}: {
  services: Pick<PublicService, 'slug' | 'title'>[];
  initialService?: string;
}) {
  const [state, setState] = useState<State>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.website) return;
    setState('sending');
    try {
      const res = await fetch(`${API}/public/quote-requests`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          organization: data.organization || undefined,
          email: data.email,
          phone: data.phone || undefined,
          serviceSlug: data.service || undefined,
          need: data.need,
          budget: data.budget || undefined,
          desiredDate: data.desiredDate || undefined,
        }),
      });
      if (!res.ok) throw new Error();
      setState('sent');
      form.reset();
    } catch {
      setState('error');
    }
  }

  if (state === 'sent') {
    return (
      <div className="rounded-lg bg-green-light p-6 text-center">
        <p className="font-display text-lg font-extrabold uppercase text-green">Demande envoyée !</p>
        <p className="mt-1 text-sm text-muted">
          Merci pour votre confiance. Nous étudions votre besoin et revenons vers vous rapidement.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <input name="name" required placeholder="Nom complet *" aria-label="Nom complet" className={inputClass} />
        <input name="organization" placeholder="Structure / Organisation" aria-label="Structure" className={inputClass} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <input name="email" type="email" required placeholder="Adresse email *" aria-label="Email" className={inputClass} />
        <input name="phone" type="tel" placeholder="Téléphone" aria-label="Téléphone" className={inputClass} />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <select name="service" defaultValue={initialService ?? ''} aria-label="Domaine d'expertise" className={inputClass}>
          <option value="">Domaine concerné…</option>
          {services.map((s) => (
            <option key={s.slug} value={s.slug}>{s.title}</option>
          ))}
        </select>
        <input name="budget" placeholder="Budget indicatif (FCFA)" aria-label="Budget indicatif" className={inputClass} />
        <input name="desiredDate" type="date" aria-label="Date souhaitée" className={inputClass} />
      </div>
      <textarea name="need" required rows={5} placeholder="Décrivez votre besoin *" aria-label="Votre besoin" className={inputClass} />
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button
        type="submit"
        disabled={state === 'sending'}
        className="w-full rounded bg-green px-6 py-3 font-bold uppercase text-white transition hover:bg-green-dark disabled:opacity-60 md:w-auto"
      >
        {state === 'sending' ? 'Envoi en cours…' : 'Envoyer ma demande de devis'}
      </button>
      {state === 'error' && (
        <p className="text-sm text-red">Une erreur est survenue. Réessayez ou appelez-nous directement.</p>
      )}
    </form>
  );
}
