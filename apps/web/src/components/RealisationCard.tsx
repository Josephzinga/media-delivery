import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CoverImage } from "./CoverImage";
import { cn, formatDateFR } from "@/lib/utils";
import type { PublicRealisation } from "@/lib/types";

export function RealisationCard({
  realisation,
}: {
  realisation: PublicRealisation;
}) {
  const meta = [realisation.clientName, realisation.serviceTitle]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      href={`/realisations/${realisation.slug}`}
      className={cn(
        "card-enter group h-80 relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl bg-ink shadow-lg outline-none ring-yellow/60",
        "transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-xl focus-visible:ring-4",
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
      )}
    >
      {/* Photo : zoom lent au survol, comme les cartes de services. */}
      <div className="absolute inset-0">
        <CoverImage
          media={realisation.cover}
          alt={realisation.title}
          className="h-full w-full"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </div>

      {/* Dégradé pour garder le texte lisible sur la photo. */}
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent transition-colors duration-500 group-hover:from-black/95 group-hover:via-black/55 motion-reduce:transition-none"
      />

      {/* Teinte de marque au survol. */}
      <span
        aria-hidden
        className="absolute inset-0 bg-green/0 transition-colors duration-500 group-hover:bg-green/20 motion-reduce:transition-none"
      />

      <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
        <span
          aria-hidden
          className={cn(
            "size-1.5 rounded-full",
            realisation.featured ? "bg-yellow" : "bg-white/70",
          )}
        />
        {realisation.featured ? "À la une" : "Réalisation"}
      </span>

      <div className="relative z-10 p-5">
        {meta ? (
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-yellow">
            {meta}
          </p>
        ) : null}

        <h3 className="mt-1 font-instrument text-lg font-extrabold uppercase leading-snug text-white transition-transform duration-500 group-hover:-translate-y-0.5 motion-reduce:transition-none">
          {realisation.title}
        </h3>

        {realisation.summary ? (
          <p className="mt-2 line-clamp-2 font-instrument text-sm font-medium leading-relaxed text-white/75">
            {realisation.summary}
          </p>
        ) : null}

        <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wide">
          <span className="truncate text-white/70">
            {realisation.completedOn
              ? `Livrée le ${formatDateFR(realisation.completedOn)}`
              : "Projet SCOM"}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-yellow">
            Voir le projet
            <ArrowUpRight
              aria-hidden
              className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            />
          </span>
        </div>
      </div>

      <span
        aria-hidden
        className="absolute bottom-0 left-0 z-10 h-1 w-0 bg-yellow transition-[width] duration-500 ease-out group-hover:w-full group-focus-visible:w-full motion-reduce:transition-none"
      />
    </Link>
  );
}
