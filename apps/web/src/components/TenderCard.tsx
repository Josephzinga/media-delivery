import Link from "next/link";
//import { formatDateFR, TENDER_TYPE_LABELS } from "@/lib/utils";
import type { PublicTender } from "@/lib/types";

export function TenderCard({ tender }: { tender: PublicTender }) {
  return (
    <Link
      href={`/appels-d-offres/${tender.slug}`}
      className="flex items-center gap-4 rounded-lg border border-green-light bg-white p-4 shadow-sm transition hover:border-green hover:shadow-md"
    >
      <span
        className={
          "shrink-0 rounded-full px-3 py-1 text-xs font-bold uppercase " +
          (tender.isOpen ? "bg-green text-white" : "bg-gray-200 text-gray-600")
        }
      >
        {tender.isOpen ? "Ouvert" : "Clos"}
      </span>
      <div className="min-w-0 grow">
        <p className="text-xs font-bold uppercase tracking-wide text-green">
          {tender.type}
        </p>
        <h3 className="truncate font-display text-sm font-extrabold uppercase md:text-base">
          {tender.title}
        </h3>
        <p className="mt-0.5 truncate text-xs text-muted">
          {tender.issuer}
          {tender.deadline && ` · Clôture le ${tender.deadline}`}
        </p>
      </div>
      <span aria-hidden className="shrink-0 text-green">
        →
      </span>
    </Link>
  );
}
