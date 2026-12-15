import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { createExperiment } from "@/lib/actions/experiments";
import { prisma } from "@/lib/prisma";
import { canEdit } from "@/lib/roles";
import { ExperimentForm } from "@/components/forms/experiment-form";
import { PageHeader, Panel, SecondaryLink } from "@/components/ui";

export default async function NewExperimentPage() {
  const session = await auth();
  if (!canEdit(session?.user?.role)) {
    redirect("/app/experiments");
  }

  const fields = await prisma.field.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <section className="space-y-6">
      <PageHeader
        title="New experiment"
        actions={<SecondaryLink href="/app/experiments">Back</SecondaryLink>}
      />
      <Panel>
        <ExperimentForm
          action={createExperiment}
          fields={fields}
          submitLabel="Create experiment"
        />
      </Panel>
    </section>
  );
}
