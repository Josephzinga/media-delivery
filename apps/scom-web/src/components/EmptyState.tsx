export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-dashed border-green-light bg-green-light/40 px-6 py-10 text-center">
      <p className="font-display text-sm font-bold uppercase tracking-wide text-green">{title}</p>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}
