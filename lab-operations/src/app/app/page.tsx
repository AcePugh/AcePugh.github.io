import Link from "next/link";
import {
  DataCollectionStatus,
  FlightStatus,
} from "@prisma/client";
import { auth } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { roleLabel } from "@/lib/role-labels";
import { canEdit } from "@/lib/roles";
import {
  dataCollectionStatusLabel,
  flightStatusLabel,
} from "@/lib/status-labels";
import {
  Badge,
  EmptyState,
  PageHeader,
  Panel,
  PrimaryLink,
} from "@/components/ui";

const NEAR_TERM_DAYS = 14;

export default async function DashboardPage() {
  const session = await auth();
  const writable = canEdit(session?.user?.role);
  const now = new Date();
  const horizon = new Date(now);
  horizon.setDate(horizon.getDate() + NEAR_TERM_DAYS);

  const [upcomingFlights, openCollections, counts] = await Promise.all([
    prisma.flight.findMany({
      where: {
        status: { in: [FlightStatus.PLANNED, FlightStatus.COMPLETED] },
        OR: [
          { date: { gte: now, lte: horizon } },
          { date: null, status: FlightStatus.PLANNED },
          { date: { lt: now }, status: FlightStatus.PLANNED },
        ],
      },
      orderBy: [{ date: "asc" }, { createdAt: "desc" }],
      take: 8,
      include: {
        experiment: { select: { id: true, title: true } },
        field: { select: { id: true, name: true } },
      },
    }),
    prisma.dataCollection.findMany({
      where: {
        status: {
          in: [DataCollectionStatus.OPEN, DataCollectionStatus.IN_PROGRESS],
        },
      },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
      take: 8,
      include: {
        experiment: { select: { id: true, title: true } },
        field: { select: { id: true, name: true } },
      },
    }),
    Promise.all([
      prisma.experiment.count(),
      prisma.field.count(),
      prisma.flight.count({ where: { status: FlightStatus.PLANNED } }),
      prisma.dataCollection.count({
        where: {
          status: {
            in: [DataCollectionStatus.OPEN, DataCollectionStatus.IN_PROGRESS],
          },
        },
      }),
    ]),
  ]);

  const [experimentCount, fieldCount, plannedFlightCount, openTaskCount] =
    counts;

  return (
    <section className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={`Signed in as ${session?.user?.email} (${roleLabel(session!.user.role)}).`}
        actions={
          writable ? (
            <PrimaryLink href="/app/flights/new">Log a flight</PrimaryLink>
          ) : null
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Panel className="p-4">
          <p className="text-sm text-[var(--muted)]">Experiments</p>
          <p className="mt-1 text-2xl font-semibold">{experimentCount}</p>
        </Panel>
        <Panel className="p-4">
          <p className="text-sm text-[var(--muted)]">Fields</p>
          <p className="mt-1 text-2xl font-semibold">{fieldCount}</p>
        </Panel>
        <Panel className="p-4">
          <p className="text-sm text-[var(--muted)]">Planned flights</p>
          <p className="mt-1 text-2xl font-semibold">{plannedFlightCount}</p>
        </Panel>
        <Panel className="p-4">
          <p className="text-sm text-[var(--muted)]">Open collection</p>
          <p className="mt-1 text-2xl font-semibold">{openTaskCount}</p>
        </Panel>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
            <h2 className="font-medium">Near-term flights</h2>
            <Link
              href="/app/flights"
              className="text-sm text-[var(--accent)] hover:underline"
            >
              View all
            </Link>
          </div>
          {upcomingFlights.length === 0 ? (
            <EmptyState message="No upcoming or overdue planned flights." />
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {upcomingFlights.map((flight) => (
                <li key={flight.id} className="px-4 py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/app/flights/${flight.id}`}
                      className="font-medium text-[var(--accent)] hover:underline"
                    >
                      {flight.purpose || "Untitled flight"}
                    </Link>
                    <Badge>{flightStatusLabel(flight.status)}</Badge>
                  </div>
                  <p className="mt-1 text-[var(--muted)]">
                    {formatDate(flight.date)}
                    {flight.experiment
                      ? ` · ${flight.experiment.title}`
                      : ""}
                    {flight.field ? ` · ${flight.field.name}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel>
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
            <h2 className="font-medium">Open data collection</h2>
            <Link
              href="/app/data-collection"
              className="text-sm text-[var(--accent)] hover:underline"
            >
              View all
            </Link>
          </div>
          {openCollections.length === 0 ? (
            <EmptyState message="No open data-collection tasks." />
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {openCollections.map((item) => (
                <li key={item.id} className="px-4 py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/app/data-collection/${item.id}`}
                      className="font-medium text-[var(--accent)] hover:underline"
                    >
                      {item.title}
                    </Link>
                    <Badge>{dataCollectionStatusLabel(item.status)}</Badge>
                  </div>
                  <p className="mt-1 text-[var(--muted)]">
                    Due {formatDate(item.dueDate)}
                    {item.experiment ? ` · ${item.experiment.title}` : ""}
                    {item.field ? ` · ${item.field.name}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </section>
  );
}
