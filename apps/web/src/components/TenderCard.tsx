import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays } from "lucide-react";
import { cn, formatDateFR, TENDER_TYPE_LABELS } from "@/lib/utils";
import { resolveTenderImage } from "@/lib/tender-image";
import type { PublicTender } from "@/lib/types";

export function TenderCard({ tender }: { tender: PublicTender }) {
  const image = resolveTenderImage(tender);
  const imageAlt = tender.attachments[0]?.media?.alt ?? tender.title;

  return (
    <Link
      href={`/appels-d-offres/${tender.slug}`}
      className={cn(
        "card-enter h-80 group relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl bg-ink shadow-lg outline-none ring-yellow/60",
        "transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-xl focus-visible:ring-4",
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
      )}
    >
      {/* Image : pièce jointe de l'appel, ou illustration de repli. */}
      <Image
        src={image}
        alt={imageAlt}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-focus-visible:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />

      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent transition-colors duration-500 group-hover:from-black/95 group-hover:via-black/55 motion-reduce:transition-none"
      />
      <span
        aria-hidden
        className="absolute inset-0 bg-green/0 transition-colors duration-500 group-hover:bg-green/20 motion-reduce:transition-none"
      />

      <span
        className={cn(
          "absolute left-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide backdrop-blur-sm",
          tender.isOpen ? "bg-green text-white" : "bg-ink/80 text-white",
        )}
      >
        <span aria-hidden className="size-1.5 rounded-full bg-yellow" />
        {tender.isOpen ? "Ouvert" : "Clos"}
      </span>
      <span
        aria-hidden
        className="absolute bottom-0 left-0 z-10 h-1 w-0 bg-yellow transition-[width] duration-500 ease-out group-hover:w-full group-focus-visible:w-full motion-reduce:transition-none"
      />
      <div className="relative z-10 p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-yellow">
          {TENDER_TYPE_LABELS[tender.type]}
        </p>

        <h3 className="mt-1 line-clamp-2 font-instrument text-lg font-extrabold uppercase leading-snug text-white transition-transform duration-500 group-hover:-translate-y-0.5 motion-reduce:transition-none">
          {tender.title}
        </h3>

        <p className="mt-1 truncate text-sm font-medium text-white/75">
          {tender.issuer}
          {tender.reference ? ` · ${tender.reference}` : ""}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wide">
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-white/70">
            <CalendarDays aria-hidden className="h-3.5 w-3.5 shrink-0" />
            {tender.deadline
              ? `Échéance : ${formatDateFR(tender.deadline)}`
              : "Sans date limite"}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-yellow">
            Consulter
            <ArrowUpRight
              aria-hidden
              className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
