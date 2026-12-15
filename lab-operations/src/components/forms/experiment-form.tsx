"use client";

import type { Experiment, ExperimentStatus } from "@prisma/client";
import type { ActionResult } from "@/lib/action-result";
import { toDateInputValue } from "@/lib/format";
import {
  experimentStatusLabel,
  EXPERIMENT_STATUSES,
} from "@/lib/status-labels";
import {
  FieldCheckboxGroup,
  RecordForm,
  TextInput,
  TextSelect,
  TextTextarea,
} from "@/components/record-form";

type Action = (
  prev: ActionResult | null,
  formData: FormData,
) => Promise<ActionResult>;

export function ExperimentForm({
  action,
  experiment,
  fields,
  selectedFieldIds = [],
  submitLabel,
}: {
  action: Action;
  experiment?: Experiment;
  fields: { id: string; name: string }[];
  selectedFieldIds?: string[];
  submitLabel: string;
}) {
  return (
    <RecordForm action={action} submitLabel={submitLabel}>
      <TextInput
        label="Title"
        name="title"
        required
        defaultValue={experiment?.title}
      />
      <TextSelect
        label="Status"
        name="status"
        defaultValue={experiment?.status ?? "PLANNED"}
        options={EXPERIMENT_STATUSES.map((status: ExperimentStatus) => ({
          value: status,
          label: experimentStatusLabel(status),
        }))}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          label="Start date"
          name="startDate"
          type="date"
          defaultValue={toDateInputValue(experiment?.startDate)}
        />
        <TextInput
          label="End date"
          name="endDate"
          type="date"
          defaultValue={toDateInputValue(experiment?.endDate)}
        />
      </div>
      <FieldCheckboxGroup fields={fields} selectedIds={selectedFieldIds} />
      <TextTextarea
        label="Notes"
        name="notes"
        defaultValue={experiment?.notes ?? undefined}
      />
    </RecordForm>
  );
}
