import { DEFAULT_PAGES } from "@/lib/defaults";
import type { PublicPage } from "@/lib/types";
import ScrollReveal from "@/components/ScrollReveal";

/** Hauteurs fixes pour une onde digitale, sans aléa au rendu. */
const WAVE = [18, 34, 24, 46, 30, 58, 38, 26, 52, 32, 22, 44, 28, 36, 20];

export function EmissionsSection({ page }: { page?: PublicPage | null }) {
  const fallback = DEFAULT_PAGES.find((item) => item.slug === "emissions");
  const body = page?.body ?? fallback?.body;

  if (!body) return null;

  return (
    <section
      className="bg-ink py-10 text-white sm:py-14"
      style={{
        backgroundImage:
          "radial-gradient(circle at 15% 0%, rgba(138,203,53,0.18), transparent 45%)",
      }}
    >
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

        <ScrollReveal className="grid gap-4 md:grid-cols-3">
          {(body.items ?? []).map((item, index) => (
            <article
              key={`${item.title}-${index}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5 transition-colors duration-200 hover:border-yellow/40 hover:bg-white/10"
            >
              <div className="flex h-20 items-end gap-1" aria-hidden="true">
                {WAVE.map((height, bar) => (
                  <span
                    key={bar}
                    className="w-1.5 rounded-full bg-yellow/70"
                    style={{ height: `${height + ((index * bar) % 9)}px` }}
                  />
                ))}
              </div>

              {item.tag ? (
                <span className="mt-5 inline-flex w-fit rounded-full bg-yellow/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-yellow">
                  {item.tag}
                </span>
              ) : null}

              <h3 className="mt-3 font-display text-xl font-extrabold uppercase leading-snug">
                {item.title}
              </h3>
              {item.description ? (
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  {item.description}
                </p>
              ) : null}
            </article>
          ))}
        </ScrollReveal>
      </div>
    </section>
  );
}
