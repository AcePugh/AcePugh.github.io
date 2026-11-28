import Link from "next/link";
import { auth } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { canEdit } from "@/lib/roles";
import { flightStatusLabel } from "@/lib/status-labels";
import {
  Badge,
  EmptyState,
  PageHeader,
  Panel,
  PrimaryLink,
} from "@/components/ui";

export default async function FlightsPage() {
  const session = await auth();
  const writable = canEdit(session?.user?.role);
  const flights = await prisma.flight.findMany({
    orderBy: [{ date: "asc" }, { createdAt: "desc" }],
    include: {
      experiment: { select: { id: true, title: true } },
      field: { select: { id: true, name: true } },
    },
  });

  return (
    <section className="space-y-6">
      <PageHeader
        title="Drone flights"
        description="Planned and completed flights linked to experiments and fields."
        actions={
          writable ? (
            <PrimaryLink href="/app/flights/new">New flight</PrimaryLink>
          ) : null
        }
      />

      <Panel>
        {flights.length === 0 ? (
          <EmptyState message="No flights yet." />
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3 font-medium">Purpose</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Experiment</th>
                <th className="px-4 py-3 font-medium">Field</th>
              </tr>
            </thead>
            <tbody>
              {flights.map((flight) => (
                <tr key={flight.id} className="border-t border-[var(--border)]">
                  <td className="px-4 py-3">
                    <Link
                      href={`/app/flights/${flight.id}`}
                      className="font-medium text-[var(--accent)] hover:underline"
                    >
                      {flight.purpose || "Untitled flight"}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{formatDate(flight.date)}</td>
                  <td className="px-4 py-3">
                    <Badge>{flightStatusLabel(flight.status)}</Badge>
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {flight.experiment ? (
                      <Link
                        href={`/app/experiments/${flight.experiment.id}`}
                        className="hover:underline"
                      >
                        {flight.experiment.title}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-[var(--muted)]">
                    {flight.field ? (
                      <Link
                        href={`/app/fields/${flight.field.id}`}
                        className="hover:underline"
                      >
                        {flight.field.name}
                      </Link>
                    ) : (
                      "—"
                    )}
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
