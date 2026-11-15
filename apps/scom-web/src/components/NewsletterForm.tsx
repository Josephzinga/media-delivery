'use client';

import { useState } from 'react';

const API = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

export function NewsletterForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = String(new FormData(form).get('email') ?? '');
    setState('sending');
    try {
      const res = await fetch(`${API}/public/newsletter`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error();
      setState('sent');
      form.reset();
    } catch {
      setState('error');
    }
  }

  if (state === 'sent') {
    return <p className="rounded bg-white/10 px-3 py-2 text-sm">Merci ! Votre inscription est enregistrée.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-2">
      <div className="flex gap-2">
        <input
          type="email"
          name="email"
          required
          placeholder="Votre adresse email"
          aria-label="Adresse email"
          className="w-full min-w-0 rounded px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-yellow"
        />
        <button
          type="submit"
          disabled={state === 'sending'}
          className="shrink-0 rounded bg-yellow px-4 py-2 text-sm font-bold uppercase text-ink disabled:opacity-60"
        >
          {state === 'sending' ? '…' : 'OK'}
        </button>
      </div>
      {state === 'error' && (
        <p className="text-xs text-red-200">Une erreur est survenue. Réessayez plus tard.</p>
      )}
    </form>
  );
}
