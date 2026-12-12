import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { createDataCollection } from "@/lib/actions/data-collections";
import { prisma } from "@/lib/prisma";
import { canEdit } from "@/lib/roles";
import { DataCollectionForm } from "@/components/forms/data-collection-form";
import { PageHeader, Panel, SecondaryLink } from "@/components/ui";

export default async function NewDataCollectionPage() {
  const session = await auth();
  if (!canEdit(session?.user?.role)) {
    redirect("/app/data-collection");
  }

  const [experiments, fields] = await Promise.all([
    prisma.experiment.findMany({
      orderBy: { title: "asc" },
      select: { id: true, title: true },
    }),
    prisma.field.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <section className="space-y-6">
      <PageHeader
        title="New data collection"
        actions={
          <SecondaryLink href="/app/data-collection">Back</SecondaryLink>
        }
      />
      <Panel>
        <DataCollectionForm
          action={createDataCollection}
          experiments={experiments}
          fields={fields}
          submitLabel="Create task"
        />
      </Panel>
    </section>
  );
}
