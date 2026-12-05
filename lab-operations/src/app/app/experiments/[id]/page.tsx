import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  deleteExperiment,
  updateExperiment,
} from "@/lib/actions/experiments";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { canEdit } from "@/lib/roles";
import { experimentStatusLabel } from "@/lib/status-labels";
import { DeleteButton } from "@/components/delete-button";
import { ExperimentForm } from "@/components/forms/experiment-form";
import {
  Badge,
  PageHeader,
  Panel,
  SecondaryLink,
} from "@/components/ui";

type PageProps = { params: Promise<{ id: string }> };

export default async function ExperimentDetailPage({ params }: PageProps) {
  const { id } = await params;
  const session = await auth();
  const writable = canEdit(session?.user?.role);

  const [experiment, fields] = await Promise.all([
    prisma.experiment.findUnique({
      where: { id },
      include: {
        fields: { include: { field: true } },
        flights: { orderBy: { date: "asc" }, take: 10 },
        dataCollections: { orderBy: { dueDate: "asc" }, take: 10 },
        createdBy: { select: { email: true, name: true } },
      },
    }),
    prisma.field.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (!experiment) notFound();

  const boundUpdate = updateExperiment.bind(null, experiment.id);
  const boundDelete = deleteExperiment.bind(null, experiment.id);
  const selectedFieldIds = experiment.fields.map(({ fieldId }) => fieldId);

  return (
    <section className="space-y-6">
      <PageHeader
        title={experiment.title}
        description={`Status: ${experimentStatusLabel(experiment.status)} · ${formatDate(experiment.startDate)} → ${formatDate(experiment.endDate)}`}
        actions={
          <>
            <SecondaryLink href="/app/experiments">All experiments</SecondaryLink>
            {writable ? (
              <DeleteButton
                confirmMessage={`Delete experiment “${experiment.title}”?`}
                action={boundDelete}
              />
            ) : null}
          </>
        }
      />

      {writable ? (
        <Panel>
          <ExperimentForm
            action={boundUpdate}
            experiment={experiment}
            fields={fields}
            selectedFieldIds={selectedFieldIds}
            submitLabel="Save changes"
          />
        </Panel>
      ) : (
        <Panel className="space-y-3 p-4 text-sm">
          <p>
            <Badge>{experimentStatusLabel(experiment.status)}</Badge>
          </p>
          <p>
            Fields:{" "}
            {experiment.fields.length === 0
              ? "—"
              : experiment.fields.map(({ field }) => field.name).join(", ")}
          </p>
          <p className="whitespace-pre-wrap">
            {experiment.notes || "No notes"}
          </p>
        </Panel>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Panel className="p-4">
          <h2 className="font-medium">Flights</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {experiment.flights.length === 0 ? (
              <li className="text-[var(--muted)]">None</li>
            ) : (
              experiment.flights.map((flight) => (
                <li key={flight.id}>
                  <Link
                    href={`/app/flights/${flight.id}`}
                    className="text-[var(--accent)] hover:underline"
                  >
                    {flight.purpose || "Flight"} · {formatDate(flight.date)}
                  </Link>
                </li>
              ))
            )}
          </ul>
        </Panel>
        <Panel className="p-4">
          <h2 className="font-medium">Data collection</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {experiment.dataCollections.length === 0 ? (
              <li className="text-[var(--muted)]">None</li>
            ) : (
              experiment.dataCollections.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/app/data-collection/${item.id}`}
                    className="text-[var(--accent)] hover:underline"
                  >
                    {item.title}
                  </Link>
                </li>
              ))
            )}
          </ul>
        </Panel>
      </div>
    </section>
  );
}
