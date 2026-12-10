import Image from "next/image";
import type { PublicMedia } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Image de couverture avec repli : tant que l'agence n'a pas fourni de photos,
 * on affiche un visuel de marque (évite les images cassées et les stocks).
 */
export function CoverImage({
  media,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, 33vw",
}: {
  media: PublicMedia | null;
  alt: string;
  className?: string;
  sizes?: string;
}) {
  if (!media) {
    return (
      <div
        aria-hidden
        className={cn(
          "relative flex items-center justify-center bg-gradient-to-br from-green to-green-dark",
          className,
        )}
      >
        <span className="font-display text-3xl font-black uppercase text-white/30">
          S.com
        </span>
        <span className="absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r from-yellow via-yellow to-red" />
      </div>
    );
  }
  return (
    <div className={cn("relative overflow-hidden", className)}>
      <Image
        src={media.url}
        alt={media.alt ?? alt}
        fill
        sizes={sizes}
        className="object-cover transition-transform  duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110 group-focus-visible:scale-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
      />
    </div>
  );
}
