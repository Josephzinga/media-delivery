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
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-green-light bg-white shadow-sm outline-none ring-yellow/60",
        "transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-green/40 hover:shadow-xl focus-visible:ring-4",
        "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
      )}
    >
      {/* Visuel en haut : pièce jointe de l'appel ou illustration de repli. */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-green-light">
        <Image
          src={image}
          alt={imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
        <span
          className={cn(
            "absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm",
            tender.isOpen ? "bg-green" : "bg-ink/80",
          )}
        >
          <span aria-hidden className="size-1.5 rounded-full bg-yellow" />
          {tender.isOpen ? "Ouvert" : "Clos"}
        </span>
        {tender.reference ? (
          <span className="absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-ink backdrop-blur-sm">
            {tender.reference}
          </span>
        ) : null}
      </div>

      {/* Texte en dessous, sur fond clair pour une lecture confortable. */}
      <div className="flex grow flex-col gap-2 p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-green">
          {TENDER_TYPE_LABELS[tender.type]}
        </p>

        <h3 className="line-clamp-2 font-montserrat! text-base uppercase leading-snug text-ink transition-colors duration-300 group-hover:text-green motion-reduce:transition-none">
          {tender.title}
        </h3>

        <p className="truncate font-montserrat text-slate-600 text-sm">
          {tender.issuer}
          {tender.reference ? ` · ${tender.reference}` : ""}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-green-light pt-3 text-xs font-semibold">
          <span className="inline-flex font-poppins min-w-0 items-center gap-1.5 truncate text-slate-500">
            <CalendarDays aria-hidden className="h-4 w-4 shrink-0 text-green" />
            {tender.deadline
              ? `Clôture le ${formatDateFR(tender.deadline)}`
              : "Sans date limite"}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-bold uppercase tracking-wide text-green">
            Détails
            <ArrowUpRight
              aria-hidden
              className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
            />
          </span>
        </div>
      </div>
    </Link>
  );
}
