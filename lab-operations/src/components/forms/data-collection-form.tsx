"use client";

import type { DataCollection, DataCollectionStatus } from "@prisma/client";
import type { ActionResult } from "@/lib/action-result";
import { toDateInputValue } from "@/lib/format";
import {
  DATA_COLLECTION_STATUSES,
  dataCollectionStatusLabel,
} from "@/lib/status-labels";
import {
  RecordForm,
  TextInput,
  TextSelect,
  TextTextarea,
} from "@/components/record-form";

type Action = (
  prev: ActionResult | null,
  formData: FormData,
) => Promise<ActionResult>;

export function DataCollectionForm({
  action,
  item,
  experiments,
  fields,
  submitLabel,
}: {
  action: Action;
  item?: DataCollection;
  experiments: { id: string; title: string }[];
  fields: { id: string; name: string }[];
  submitLabel: string;
}) {
  return (
    <RecordForm action={action} submitLabel={submitLabel}>
      <TextInput
        label="Title"
        name="title"
        required
        defaultValue={item?.title}
      />
      <TextInput
        label="Method"
        name="method"
        defaultValue={item?.method ?? undefined}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          label="Due date"
          name="dueDate"
          type="date"
          defaultValue={toDateInputValue(item?.dueDate)}
        />
        <TextSelect
          label="Status"
          name="status"
          defaultValue={item?.status ?? "OPEN"}
          options={DATA_COLLECTION_STATUSES.map(
            (status: DataCollectionStatus) => ({
              value: status,
              label: dataCollectionStatusLabel(status),
            }),
          )}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextSelect
          label="Experiment"
          name="experimentId"
          allowEmpty
          emptyLabel="No experiment"
          defaultValue={item?.experimentId}
          options={experiments.map((experiment) => ({
            value: experiment.id,
            label: experiment.title,
          }))}
        />
        <TextSelect
          label="Field"
          name="fieldId"
          allowEmpty
          emptyLabel="No field"
          defaultValue={item?.fieldId}
          options={fields.map((field) => ({
            value: field.id,
            label: field.name,
          }))}
        />
      </div>
      <TextTextarea
        label="Notes"
        name="notes"
        defaultValue={item?.notes ?? undefined}
      />
    </RecordForm>
  );
}
