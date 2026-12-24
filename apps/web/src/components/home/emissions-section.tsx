import Image from "next/image";
import { DEFAULT_PAGES } from "@/lib/defaults";
import type { PageItem, PublicPage } from "@/lib/types";
import { richTextToText } from "@/lib/utils";

/** Hauteurs fixes pour une onde digitale, sans aléa au rendu. */
const WAVE = [18, 34, 24, 46, 30, 58, 38, 26, 52, 32, 22, 44, 28, 36, 20];

const FALLBACK_IMAGES = [
  "/images/portrait-man-working-as-engineer.jpg",
  "/images/team-leader-online-videocall-with-workers-using-mobile-phone.jpg",
  "/images/table-with-content-creator-stuff-camera-microphone-tripod-headphones-working-from-home.jpg",
  "/images/1.png",
  "/images/2.png",
  "/images/3.png",
];

function EmissionCard({ item, index }: { item: PageItem; index: number }) {
  const image =
    item.image?.url ?? FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];
  const description = richTextToText(item.description);

  return (
    <article className="group w-[260px] shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition-colors duration-200 hover:border-yellow/40 hover:bg-white/10 sm:w-[320px]">
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={image}
          alt={item.title}
          fill
          sizes="(max-width: 640px) 80vw, 320px"
          className="object-cover transition-transform duration-700 group-hover:scale-110 motion-reduce:transition-none"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent"
        />

        {item.tag ? (
          <span className="absolute left-4 top-4 rounded-full bg-yellow px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
            {item.tag}
          </span>
        ) : null}

        <div
          className="absolute bottom-4 left-4 flex items-end gap-[3px]"
          aria-hidden="true"
        >
          {WAVE.slice(0, 10).map((height, bar) => (
            <span
              key={bar}
              className="w-1 rounded-full bg-yellow/80"
              style={{ height: `${height + ((index * bar) % 9)}px` }}
            />
          ))}
        </div>
      </div>

      <div className="p-5">
        <h3 className="font-display text-xl font-extrabold uppercase leading-snug text-white">
          {item.title}
        </h3>
        {description ? (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/70">
            {description}
          </p>
        ) : null}
        {item.document ? (
          <a
            href={item.document.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex text-xs font-bold uppercase tracking-wide text-yellow underline"
          >
            Télécharger le PDF
          </a>
        ) : null}
      </div>
    </article>
  );
}

export function EmissionsSection({ page }: { page?: PublicPage | null }) {
  const fallback = DEFAULT_PAGES.find((item) => item.slug === "emissions");
  const body = page?.body ?? fallback?.body;

  if (!body) return null;

  const items = body.items ?? [];

  return (
    <section className="relative overflow-hidden bg-ink py-10 text-white sm:py-14">
      <div>
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-8 max-w-2xl">
            {body.eyebrow ? (
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-yellow">
                {body.eyebrow}
              </p>
            ) : null}
            <h2 className="mt-3 font-display text-3xl font-black uppercase leading-tight md:text-4xl">
              {body.title}
            </h2>
            {body.description ? (
              <p className="mt-4 text-sm leading-relaxed text-white/70 md:text-base">
                {body.description}
              </p>
            ) : null}
          </div>
        </div>

        {items.length > 0 ? (
          <div
            className="overflow-hidden"
            style={{
              maskImage:
                "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
            }}
          >
            <div className="emissions-loop flex w-max">
              {[0, 1].map((set) => (
                <div
                  key={set}
                  aria-hidden={set === 1 ? true : undefined}
                  className="flex shrink-0 gap-4 pr-4"
                >
                  {items.map((item, index) => (
                    <EmissionCard
                      key={`${set}-${item.title}-${index}`}
                      item={item}
                      index={index}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
