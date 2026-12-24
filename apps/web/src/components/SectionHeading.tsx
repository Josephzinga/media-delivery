import { cn } from "cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  variant = "default",
}: {
  eyebrow?: string;
  title: string;
  description?: string | null;
  href?: string;
  variant?: "default" | "dark";
}) {
  const isDark = variant === "dark";

  return (
    <div className="mb-10 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p
            className={cn(
              "mb-3 text-xs font-bold uppercase tracking-[0.2em]",
              isDark ? "text-yellow" : "text-green",
            )}
          >
            {eyebrow}
          </p>
        )}

        <h2
          className={cn(
            "max-w-3xl font-montserrat! text-3xl font-black uppercase leading-[1.1] md:text-5xl",
            isDark ? "text-white" : "text-ink",
          )}
        >
          {title}
        </h2>

        {description && (
          <p
            className={cn(
              "mt-4 max-w-2xl text-sm leading-relaxed md:text-base",
              isDark ? "text-white/60" : "text-gray-600",
            )}
          >
            {description}
          </p>
        )}
      </div>

      {href && (
        <a
          href={href}
          className={cn(
            "shrink-0 text-sm font-bold uppercase underline-offset-4 hover:underline",
            isDark ? "text-yellow" : "text-green",
          )}
        >
          Tout voir →
        </a>
      )}
    </div>
  );
}
