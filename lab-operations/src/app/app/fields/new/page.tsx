import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { createField } from "@/lib/actions/fields";
import { canEdit } from "@/lib/roles";
import { FieldForm } from "@/components/forms/field-form";
import { PageHeader, Panel, SecondaryLink } from "@/components/ui";

export default async function NewFieldPage() {
  const session = await auth();
  if (!canEdit(session?.user?.role)) {
    redirect("/app/fields");
  }

  return (
    <section className="space-y-6">
      <PageHeader
        title="New field"
        actions={<SecondaryLink href="/app/fields">Back</SecondaryLink>}
      />
      <Panel>
        <FieldForm action={createField} submitLabel="Create field" />
      </Panel>
    </section>
  );
}
