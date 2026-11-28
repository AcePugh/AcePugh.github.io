import Link from "next/link";
import { auth } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { canEdit } from "@/lib/roles";
import { dataCollectionStatusLabel } from "@/lib/status-labels";
import {
  Badge,
  EmptyState,
  PageHeader,
  Panel,
  PrimaryLink,
} from "@/components/ui";

export default async function DataCollectionPage() {
  const session = await auth();
  const writable = canEdit(session?.user?.role);
  const items = await prisma.dataCollection.findMany({
    orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
    include: {
      experiment: { select: { id: true, title: true } },
      field: { select: { id: true, name: true } },
    },
  });

  return (
    <section className="space-y-6">
      <PageHeader
        title="Data collection"
        description="What to collect, method, due dates, and status by experiment/field."
        actions={
          writable ? (
            <PrimaryLink href="/app/data-collection/new">
              New task
            </PrimaryLink>
          ) : null
        }
      />

      <Panel>
        {items.length === 0 ? (
          <EmptyState message="No data-collection tasks yet." />
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Due</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Links</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-t border-[var(--border)]">
                  <td className="px-4 py-3">
                    <Link
                      href={`/app/data-collection/${item.id}`}
                      className="font-medium text-[var(--accent)] hover:underline"
                    >
                      {item.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{formatDate(item.dueDate)}</td>
                  <td className="px-4 py-3">
                    <Badge>{dataCollectionStatusLabel(item.status)}</Badge>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {item.method || "—"}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {[
                      item.experiment?.title,
                      item.field?.name,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "—"}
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
