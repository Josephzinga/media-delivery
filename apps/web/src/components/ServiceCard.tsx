import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { PublicService } from "@/lib/types";
import { resolveServiceImage } from "@/lib/service-image";

export function ServiceCard({
  service,
  index,
}: {
  service: PublicService;
  index: number;
}) {
  const image = resolveServiceImage(service, index);

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group relative shadow-lg isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl bg-ink shadow-sm outline-none ring-yellow/60 transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-xl focus-visible:ring-4 sm:aspect-[4/5]"
    >
      {/* Photo : zoom lent + léger glissement au survol. */}
      <Image
        src={image}
        alt={service.cover?.alt ?? service.title}
        fill
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-focus-visible:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />

      {/* Dégradé : garantit la lisibilité du texte posé sur la photo. */}
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent transition-colors duration-500 group-hover:from-black/95 group-hover:via-black/55"
      />

      {/* Teinte de marque au survol. */}
      <span
        aria-hidden
        className="absolute inset-0 bg-green/0 transition-colors duration-500 group-hover:bg-green/20"
      />

      {/* Numéro du domaine. */}
      <span className="absolute left-4 top-4 z-10 inline-grid h-8 min-w-8 place-items-center rounded-full border border-white/20 bg-white/10 px-2 text-xs font-bold tracking-wider text-white backdrop-blur-sm transition duration-500 group-hover:scale-110 group-hover:border-yellow/60 group-hover:text-yellow">
        {String(index + 1).padStart(2, "0")}
      </span>

      {/* Texte en surimpression. */}
      <div className="relative z-10 p-5">
        <h3 className="font-instrument  text-lg font-extrabold uppercase leading-snug text-white transition-transform duration-500 group-hover:-translate-y-0.5">
          {service.title}
        </h3>
        {service.summary && (
          <p className="mt-2 line-clamp-2 font-instrument font-medium text-sm leading-relaxed text-white/75">
            {service.summary}
          </p>
        )}
        <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-yellow">
          Découvrir
          <ArrowUpRight
            aria-hidden
            className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>

      {/* Petit accent qui se déploie en bas. */}
      <span
        aria-hidden
        className="absolute bottom-0 left-0 z-10 h-1 w-0 bg-yellow transition-[width] duration-500 ease-out group-hover:w-full"
      />
    </Link>
  );
}
