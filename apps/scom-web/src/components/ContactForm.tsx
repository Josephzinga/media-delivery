'use client';

import { useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';
type State = 'idle' | 'sending' | 'sent' | 'error';

const inputClass =
  'w-full rounded border border-green-light px-3 py-2.5 text-sm focus:border-green focus:outline-none focus:ring-1 focus:ring-green';

export function ContactForm() {
  const [state, setState] = useState<State>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.website) return; // honeypot anti-spam (compléter avec Turnstile côté API)
    setState('sending');
    try {
      const res = await fetch(`${API}/public/contact`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          phone: data.phone || undefined,
          subject: data.subject || undefined,
          message: data.message,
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
        <p className="font-display text-lg font-extrabold uppercase text-green">Message envoyé !</p>
        <p className="mt-1 text-sm text-muted">Notre équipe vous répondra dans les plus brefs délais.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <input name="name" required placeholder="Nom complet *" aria-label="Nom complet" className={inputClass} />
        <input name="email" type="email" required placeholder="Adresse email *" aria-label="Email" className={inputClass} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <input name="phone" type="tel" placeholder="Téléphone" aria-label="Téléphone" className={inputClass} />
        <input name="subject" placeholder="Objet" aria-label="Objet" className={inputClass} />
      </div>
      <textarea name="message" required rows={5} placeholder="Votre message *" aria-label="Message" className={inputClass} />
      {/* Honeypot : invisible pour les humains, rempli par les bots */}
      <input name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button
        type="submit"
        disabled={state === 'sending'}
        className="w-full rounded bg-green px-6 py-3 font-bold uppercase text-white transition hover:bg-green-dark disabled:opacity-60 md:w-auto"
      >
        {state === 'sending' ? 'Envoi en cours…' : 'Envoyer le message'}
      </button>
      {state === 'error' && (
        <p className="text-sm text-red">Une erreur est survenue. Réessayez ou contactez-nous par téléphone.</p>
      )}
    </form>
  );
}
