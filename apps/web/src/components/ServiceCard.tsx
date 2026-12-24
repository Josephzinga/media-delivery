import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn, richTextToText } from "@/lib/utils";
import type { PublicService } from "@/lib/types";
import { resolveServiceImage } from "@/lib/service-image";

type ServiceCardVariant = "featured" | "default" | "compact";

export function ServiceCard({
  service,
  index,
  fill = false,
  variant = "default",
}: {
  service: PublicService;
  index: number;
  /** Remplit entièrement la cellule d'une grille bento. */
  fill?: boolean;
  variant?: ServiceCardVariant;
}) {
  const image = resolveServiceImage(service, index);
  const isFeatured = variant === "featured";
  const isCompact = variant === "compact";
  const summary = richTextToText(service.summary);

  return (
    <Link
      href={`/services/${service.slug}`}
      data-service-card
      className={cn(
        "group relative isolate flex flex-col justify-end overflow-hidden rounded-xl border border-white/10 bg-[#1A2925] shadow-lg outline-none transition-[border-color,transform,box-shadow] duration-500 hover:-translate-y-1 hover:border-yellow/40 hover:shadow-2xl focus-visible:ring-4 focus-visible:ring-yellow/60",
        fill ? "h-full w-full" : "aspect-[4/3] sm:aspect-[4/5]",
      )}
    >
      {/* Image */}
      <Image
        src={image}
        alt={service.cover?.alt ?? service.title}
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="object-cover transition-transform duration-1000 ease-out group-hover:scale-110 motion-reduce:transition-none"
      />

      {/* Dégradé */}
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"
      />

      {/* Teinte au survol */}
      <span
        aria-hidden
        className="absolute inset-0 bg-green/0 transition-colors duration-700 group-hover:bg-green/20"
      />

      {/* Numéro */}
      <span
        className={cn(
          "absolute left-5 top-5 grid place-items-center rounded-full border border-white/30 bg-black/20 font-bold tracking-widest text-white backdrop-blur-md",
          isFeatured ? "h-12 w-12 text-sm" : "h-10 w-10 text-xs",
        )}
      >
        {String(index + 1).padStart(2, "0")}
      </span>

      {/* Contenu */}
      <div
        className={cn(
          "relative z-10",
          isFeatured
            ? "p-6 md:p-8"
            : isCompact
              ? "p-4"
              : "p-5 md:p-6",
        )}
      >
        <h3
          className={cn(
            "font-display font-black uppercase leading-tight text-white",
            isFeatured
              ? "line-clamp-3 text-3xl md:text-4xl"
              : isCompact
                ? "line-clamp-2 text-base md:text-lg"
                : "line-clamp-2 text-xl md:text-2xl",
          )}
        >
          {service.title}
        </h3>

        {summary && !isCompact ? (
          <p
            className={cn(
              "mt-3 text-sm leading-relaxed text-white/70",
              isFeatured ? "line-clamp-3 max-w-md" : "line-clamp-2 max-w-sm",
            )}
          >
            {summary}
          </p>
        ) : null}

        <span
          className={cn(
            "inline-flex items-center gap-2 font-bold uppercase tracking-widest text-yellow",
            isFeatured ? "mt-6 text-xs" : isCompact ? "mt-3 text-[10px]" : "mt-5 text-xs",
          )}
        >
          Découvrir
          <ArrowUpRight
            aria-hidden
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </span>
      </div>

      {/* Ligne décorative */}
      <span
        aria-hidden
        className="absolute bottom-0 left-0 h-1 w-0 bg-yellow transition-[width] duration-700 group-hover:w-full"
      />
    </Link>
  );
}
