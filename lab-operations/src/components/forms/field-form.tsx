"use client";

import type { Field } from "@prisma/client";
import type { ActionResult } from "@/lib/action-result";
import {
  RecordForm,
  TextInput,
  TextTextarea,
} from "@/components/record-form";

type Action = (
  prev: ActionResult | null,
  formData: FormData,
) => Promise<ActionResult>;

export function FieldForm({
  action,
  field,
  submitLabel,
}: {
  action: Action;
  field?: Field;
  submitLabel: string;
}) {
  return (
    <RecordForm action={action} submitLabel={submitLabel}>
      <TextInput
        label="Name"
        name="name"
        required
        defaultValue={field?.name}
      />
      <TextTextarea
        label="Location notes"
        name="locationNotes"
        defaultValue={field?.locationNotes ?? undefined}
      />
      <TextInput
        label="Tags"
        name="tags"
        defaultValue={field?.tags.join(", ")}
        placeholder="crop, season (comma-separated)"
      />
      <TextTextarea
        label="Notes"
        name="notes"
        defaultValue={field?.notes ?? undefined}
      />
    </RecordForm>
  );
}
