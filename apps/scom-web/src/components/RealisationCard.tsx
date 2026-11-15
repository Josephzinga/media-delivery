import Link from "next/link";
import { CoverImage } from "./CoverImage";
import { formatDateFR } from "@/lib/utils";
import type { PublicRealisation } from "@/lib/types";

export function RealisationCard({
  realisation,
}: {
  realisation: PublicRealisation;
}) {
  return (
    <Link
      href={`/realisations/${realisation.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-green-light bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <CoverImage
        media={realisation.cover}
        alt={realisation.title}
        className="aspect-[4/3] w-full"
      />
      <div className="flex grow flex-col p-4">
        {realisation.serviceTitle && (
          <p className="text-xs font-bold uppercase tracking-wide text-green">
            {realisation.serviceTitle}
          </p>
        )}
        <h3 className="mt-1 font-display text-base font-extrabold uppercase leading-snug group-hover:text-green">
          {realisation.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-muted">
          {realisation.summary ?? realisation.clientName ?? ""}
        </p>
        {realisation.completedOn && (
          <p className="mt-3 text-xs text-muted">
            Livrée le {formatDateFR(realisation.completedOn)}
          </p>
        )}
      </div>
    </Link>
  );
}
