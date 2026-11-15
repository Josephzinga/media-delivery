import Link from "next/link";
import type { PublicSettings } from "@/lib/types";
import Image from "next/image";

export function Hero({ settings: s }: { settings: PublicSettings }) {
  return (
    <section className="relative h-150 overflow-hidden bg-green text-white">
      <div aria-hidden className="absolute right-0 h-full overflow-hidden">
        <Image
          height={300}
          width={940}
          alt="african-american-blogger-reviewing-studio-light-camera"
          src="/images/african-american-blogger-reviewing-studio-light-camera.jpg"
          className="h-full"
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-16 md:py-24">
        <p className="mb-3 text-sm font-bold uppercase tracking-widest text-yellow">
          Agence de communication globale — Bamako
        </p>
        <h1 className="max-w-3xl font-display text-4xl font-black uppercase leading-tight md:text-6xl">
          {s.slogan}
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-white/90">
          Communication institutionnelle, digitale, management culturel et
          artistique, production audiovisuelle, événementiel : nous mettons
          votre projet au cœur de votre visibilité.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/devis"
            className="rounded bg-yellow px-6 py-3 font-bold uppercase text-ink shadow transition hover:brightness-95"
          >
            Demander un devis
          </Link>
          <Link
            href="/realisations"
            className="rounded border-2 border-white px-6 py-3 font-bold uppercase text-white transition hover:bg-white/10"
          >
            Nos réalisations
          </Link>
        </div>
        <div className="mt-10 flex flex-wrap gap-4 text-sm font-semibold">
          <a
            href={`tel:${s.phones[0]?.replace(/\s/g, "")}`}
            className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20"
          >
            {s.phones[0]}
          </a>
          <a
            href={`mailto:${s.email}`}
            className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20"
          >
            {s.email}
          </a>
          <a
            href={s.socials.facebook ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-white/10 px-4 py-2 hover:bg-white/20"
          >
            Facebook /SCOMAGENCE
          </a>
        </div>
      </div>
    </section>
  );
}
