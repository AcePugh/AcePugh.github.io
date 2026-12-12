import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { createFlight } from "@/lib/actions/flights";
import { prisma } from "@/lib/prisma";
import { canEdit } from "@/lib/roles";
import { FlightForm } from "@/components/forms/flight-form";
import { PageHeader, Panel, SecondaryLink } from "@/components/ui";

export default async function NewFlightPage() {
  const session = await auth();
  if (!canEdit(session?.user?.role)) {
    redirect("/app/flights");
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
        title="New flight"
        actions={<SecondaryLink href="/app/flights">Back</SecondaryLink>}
      />
      <Panel>
        <FlightForm
          action={createFlight}
          experiments={experiments}
          fields={fields}
          submitLabel="Create flight"
        />
      </Panel>
    </section>
  );
}
