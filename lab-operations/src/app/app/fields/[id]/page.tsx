import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { deleteField, updateField } from "@/lib/actions/fields";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { canEdit } from "@/lib/roles";
import { DeleteButton } from "@/components/delete-button";
import { FieldForm } from "@/components/forms/field-form";
import {
  Badge,
  PageHeader,
  Panel,
  SecondaryLink,
} from "@/components/ui";

type PageProps = { params: Promise<{ id: string }> };

export default async function FieldDetailPage({ params }: PageProps) {
  const { id } = await params;
  const session = await auth();
  const writable = canEdit(session?.user?.role);
  const field = await prisma.field.findUnique({
    where: { id },
    include: {
      experiments: { include: { experiment: true } },
      flights: { orderBy: { date: "asc" }, take: 10 },
      dataCollections: { orderBy: { dueDate: "asc" }, take: 10 },
    },
  });

  if (!field) notFound();

  const boundUpdate = updateField.bind(null, field.id);
  const boundDelete = deleteField.bind(null, field.id);

  return (
    <section className="space-y-6">
      <PageHeader
        title={field.name}
        description={`Updated ${formatDate(field.updatedAt)}`}
        actions={
          <>
            <SecondaryLink href="/app/fields">All fields</SecondaryLink>
            {writable ? (
              <DeleteButton
                confirmMessage={`Delete field “${field.name}”?`}
                action={boundDelete}
              />
            ) : null}
          </>
        }
      />

      {writable ? (
        <Panel>
          <FieldForm
            action={boundUpdate}
            field={field}
            submitLabel="Save changes"
          />
        </Panel>
      ) : (
        <Panel className="space-y-3 p-4 text-sm">
          <p>
            <span className="text-[var(--muted)]">Location: </span>
            {field.locationNotes || "—"}
          </p>
          <div className="flex flex-wrap gap-1">
            {field.tags.length === 0
              ? "No tags"
              : field.tags.map((tag) => <Badge key={tag}>{tag}</Badge>)}
          </div>
          <p className="whitespace-pre-wrap">{field.notes || "No notes"}</p>
        </Panel>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Panel className="p-4">
          <h2 className="font-medium">Experiments</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {field.experiments.length === 0 ? (
              <li className="text-[var(--muted)]">None linked</li>
            ) : (
              field.experiments.map(({ experiment }) => (
                <li key={experiment.id}>
                  <Link
                    href={`/app/experiments/${experiment.id}`}
                    className="text-[var(--accent)] hover:underline"
                  >
                    {experiment.title}
                  </Link>
                </li>
              ))
            )}
          </ul>
        </Panel>
        <Panel className="p-4">
          <h2 className="font-medium">Flights</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {field.flights.length === 0 ? (
              <li className="text-[var(--muted)]">None</li>
            ) : (
              field.flights.map((flight) => (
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
            {field.dataCollections.length === 0 ? (
              <li className="text-[var(--muted)]">None</li>
            ) : (
              field.dataCollections.map((item) => (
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
