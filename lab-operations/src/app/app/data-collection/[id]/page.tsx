import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  deleteDataCollection,
  updateDataCollection,
} from "@/lib/actions/data-collections";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { canEdit } from "@/lib/roles";
import { dataCollectionStatusLabel } from "@/lib/status-labels";
import { DeleteButton } from "@/components/delete-button";
import { DataCollectionForm } from "@/components/forms/data-collection-form";
import {
  Badge,
  PageHeader,
  Panel,
  SecondaryLink,
} from "@/components/ui";

type PageProps = { params: Promise<{ id: string }> };

export default async function DataCollectionDetailPage({ params }: PageProps) {
  const { id } = await params;
  const session = await auth();
  const writable = canEdit(session?.user?.role);

  const [item, experiments, fields] = await Promise.all([
    prisma.dataCollection.findUnique({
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

  if (!item) notFound();

  const boundUpdate = updateDataCollection.bind(null, item.id);
  const boundDelete = deleteDataCollection.bind(null, item.id);

  return (
    <section className="space-y-6">
      <PageHeader
        title={item.title}
        description={`${dataCollectionStatusLabel(item.status)} · due ${formatDate(item.dueDate)}`}
        actions={
          <>
            <SecondaryLink href="/app/data-collection">All tasks</SecondaryLink>
            {writable ? (
              <DeleteButton
                confirmMessage={`Delete “${item.title}”?`}
                action={boundDelete}
              />
            ) : null}
          </>
        }
      />

      {writable ? (
        <Panel>
          <DataCollectionForm
            action={boundUpdate}
            item={item}
            experiments={experiments}
            fields={fields}
            submitLabel="Save changes"
          />
        </Panel>
      ) : (
        <Panel className="space-y-3 p-4 text-sm">
          <p>
            <Badge>{dataCollectionStatusLabel(item.status)}</Badge>
          </p>
          <p>Method: {item.method || "—"}</p>
          <p>
            Experiment:{" "}
            {item.experiment ? (
              <Link
                href={`/app/experiments/${item.experiment.id}`}
                className="text-[var(--accent)] hover:underline"
              >
                {item.experiment.title}
              </Link>
            ) : (
              "—"
            )}
          </p>
          <p>
            Field:{" "}
            {item.field ? (
              <Link
                href={`/app/fields/${item.field.id}`}
                className="text-[var(--accent)] hover:underline"
              >
                {item.field.name}
              </Link>
            ) : (
              "—"
            )}
          </p>
          <p className="whitespace-pre-wrap">{item.notes || "No notes"}</p>
        </Panel>
      )}
    </section>
  );
}
