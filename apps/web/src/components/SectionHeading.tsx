export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
}: {
  eyebrow?: string;
  title: string;
  description?: string | null;
  href?: string;
}) {
  return (
    <div className="mb-7 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-sm font-bold uppercase tracking-widest text-green">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-2xl font-black uppercase leading-tight md:text-3xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted md:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {href && (
        <a
          href={href}
          className="shrink-0 text-sm font-bold uppercase text-green underline-offset-4 hover:underline"
        >
          Tout voir →
        </a>
      )}
    </div>
  );
}
