import Link from "next/link";
import { auth } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { canEdit } from "@/lib/roles";
import { experimentStatusLabel } from "@/lib/status-labels";
import {
  Badge,
  EmptyState,
  PageHeader,
  Panel,
  PrimaryLink,
} from "@/components/ui";

export default async function ExperimentsPage() {
  const session = await auth();
  const writable = canEdit(session?.user?.role);
  const experiments = await prisma.experiment.findMany({
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
    include: {
      fields: { include: { field: true } },
      createdBy: { select: { email: true, name: true } },
    },
  });

  return (
    <section className="space-y-6">
      <PageHeader
        title="Experiments"
        description="Name, status, dates, linked fields, and notes."
        actions={
          writable ? (
            <PrimaryLink href="/app/experiments/new">New experiment</PrimaryLink>
          ) : null
        }
      />

      <Panel>
        {experiments.length === 0 ? (
          <EmptyState message="No experiments yet." />
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Dates</th>
                <th className="px-4 py-3 font-medium">Fields</th>
              </tr>
            </thead>
            <tbody>
              {experiments.map((experiment) => (
                <tr
                  key={experiment.id}
                  className="border-t border-[var(--border)]"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/app/experiments/${experiment.id}`}
                      className="font-medium text-[var(--accent)] hover:underline"
                    >
                      {experiment.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <Badge>{experimentStatusLabel(experiment.status)}</Badge>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {formatDate(experiment.startDate)} →{" "}
                    {formatDate(experiment.endDate)}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {experiment.fields.length === 0
                      ? "—"
                      : experiment.fields
                          .map(({ field }) => field.name)
                          .join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </section>
  );
}
