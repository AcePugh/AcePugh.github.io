export function PlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="max-w-2xl text-[var(--muted)]">{description}</p>
      <p className="rounded border border-dashed border-[var(--border)] bg-[var(--panel)] px-4 py-8 text-sm text-[var(--muted)]">
        CRUD UI ships in the next task. Schema and auth are ready.
      </p>
    </section>
  );
}
