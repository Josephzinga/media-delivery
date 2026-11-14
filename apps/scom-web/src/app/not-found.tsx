import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-6xl font-black text-green">404</p>
      <h1 className="mt-4 font-display text-2xl font-extrabold uppercase">Page introuvable</h1>
      <p className="mt-2 text-muted">La page demandée n'existe pas ou a été déplacée.</p>
      <Link href="/" className="mt-6 inline-block rounded bg-green px-6 py-3 font-bold uppercase text-white">
        Retour à l'accueil
      </Link>
    </div>
  );
}
