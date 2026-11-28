import Link from "next/link";
import { auth } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { canEdit } from "@/lib/roles";
import {
  Badge,
  EmptyState,
  PageHeader,
  Panel,
  PrimaryLink,
} from "@/components/ui";

export default async function FieldsPage() {
  const session = await auth();
  const writable = canEdit(session?.user?.role);
  const fields = await prisma.field.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { experiments: true, flights: true } } },
  });

  return (
    <section className="space-y-6">
      <PageHeader
        title="Fields"
        description="Field IDs, location notes, crop/season tags, and notes."
        actions={writable ? <PrimaryLink href="/app/fields/new">New field</PrimaryLink> : null}
      />

      <Panel>
        {fields.length === 0 ? (
          <EmptyState message="No fields yet." />
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Tags</th>
                <th className="px-4 py-3 font-medium">Links</th>
                <th className="px-4 py-3 font-medium">Updated</th>
              </tr>
            </thead>
            <tbody>
              {fields.map((field) => (
                <tr key={field.id} className="border-t border-[var(--border)]">
                  <td className="px-4 py-3">
                    <Link
                      href={`/app/fields/${field.id}`}
                      className="font-medium text-[var(--accent)] hover:underline"
                    >
                      {field.name}
                    </Link>
                    {field.locationNotes ? (
                      <p className="mt-1 line-clamp-1 text-[var(--muted)]">
                        {field.locationNotes}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {field.tags.length === 0
                        ? "—"
                        : field.tags.map((tag) => (
                            <Badge key={tag}>{tag}</Badge>
                          ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {field._count.experiments} exp · {field._count.flights}{" "}
                    flights
                  </td>
                  <td className="px-4 py-3">{formatDate(field.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Panel>
    </section>
  );
}
