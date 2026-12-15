import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { deleteFlight, updateFlight } from "@/lib/actions/flights";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { canEdit } from "@/lib/roles";
import { flightStatusLabel } from "@/lib/status-labels";
import { DeleteButton } from "@/components/delete-button";
import { FlightForm } from "@/components/forms/flight-form";
import {
  Badge,
  PageHeader,
  Panel,
  SecondaryLink,
} from "@/components/ui";

type PageProps = { params: Promise<{ id: string }> };

export default async function FlightDetailPage({ params }: PageProps) {
  const { id } = await params;
  const session = await auth();
  const writable = canEdit(session?.user?.role);

  const [flight, experiments, fields] = await Promise.all([
    prisma.flight.findUnique({
      where: { id },
      include: {
        experiment: { select: { id: true, title: true } },
        field: { select: { id: true, name: true } },
      },
    }),
    prisma.experiment.findMany({
      orderBy: { title: "asc" },
      select: { id: true, title: true },
    }),
    prisma.field.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!flight) notFound();

  const boundUpdate = updateFlight.bind(null, flight.id);
  const boundDelete = deleteFlight.bind(null, flight.id);

  return (
    <section className="space-y-6">
      <PageHeader
        title={flight.purpose || "Flight"}
        description={`${flightStatusLabel(flight.status)} · ${formatDate(flight.date)}`}
        actions={
          <>
            <SecondaryLink href="/app/flights">All flights</SecondaryLink>
            {writable ? (
              <DeleteButton
                confirmMessage="Delete this flight?"
                action={boundDelete}
              />
            ) : null}
          </>
        }
      />

      {writable ? (
        <Panel>
          <FlightForm
            action={boundUpdate}
            flight={flight}
            experiments={experiments}
            fields={fields}
            submitLabel="Save changes"
          />
        </Panel>
      ) : (
        <Panel className="space-y-3 p-4 text-sm">
          <p>
            <Badge>{flightStatusLabel(flight.status)}</Badge>
          </p>
          <p>
            Experiment:{" "}
            {flight.experiment ? (
              <Link
                href={`/app/experiments/${flight.experiment.id}`}
                className="text-[var(--accent)] hover:underline"
              >
                {flight.experiment.title}
              </Link>
            ) : (
              "—"
            )}
          </p>
          <p>
            Field:{" "}
            {flight.field ? (
              <Link
                href={`/app/fields/${flight.field.id}`}
                className="text-[var(--accent)] hover:underline"
              >
                {flight.field.name}
              </Link>
            ) : (
              "—"
            )}
          </p>
          <p className="whitespace-pre-wrap">{flight.notes || "No notes"}</p>
        </Panel>
      )}
    </section>
  );
}
