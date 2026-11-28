import { auth } from "@/lib/auth";
import { roleLabel } from "@/lib/role-labels";

export default async function DashboardPage() {
  const session = await auth();

  return (
    <section className="space-y-4">
      <h1 className="font-[family-name:var(--font-fraunces)] text-3xl font-semibold tracking-tight">
        Dashboard
      </h1>
      <p className="text-[var(--muted)]">
        Signed in as {session?.user?.email} ({roleLabel(session!.user.role)}).
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded border border-[var(--border)] bg-[var(--panel)] p-4">
          <h2 className="font-medium">Upcoming flights</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Placeholder — flight CRUD comes next.
          </p>
        </div>
        <div className="rounded border border-[var(--border)] bg-[var(--panel)] p-4">
          <h2 className="font-medium">Open data collection</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Placeholder — data-collection CRUD comes next.
          </p>
        </div>
      </div>
    </section>
  );
}
