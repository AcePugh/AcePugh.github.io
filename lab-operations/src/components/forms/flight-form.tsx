"use client";

import type { Flight, FlightStatus } from "@prisma/client";
import type { ActionResult } from "@/lib/action-result";
import { toDateInputValue } from "@/lib/format";
import { FLIGHT_STATUSES, flightStatusLabel } from "@/lib/status-labels";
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

export function FlightForm({
  action,
  flight,
  experiments,
  fields,
  submitLabel,
}: {
  action: Action;
  flight?: Flight;
  experiments: { id: string; title: string }[];
  fields: { id: string; name: string }[];
  submitLabel: string;
}) {
  return (
    <RecordForm action={action} submitLabel={submitLabel}>
      <TextInput
        label="Purpose"
        name="purpose"
        defaultValue={flight?.purpose ?? undefined}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextInput
          label="Date"
          name="date"
          type="date"
          defaultValue={toDateInputValue(flight?.date)}
        />
        <TextSelect
          label="Status"
          name="status"
          defaultValue={flight?.status ?? "PLANNED"}
          options={FLIGHT_STATUSES.map((status: FlightStatus) => ({
            value: status,
            label: flightStatusLabel(status),
          }))}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextSelect
          label="Experiment"
          name="experimentId"
          allowEmpty
          emptyLabel="No experiment"
          defaultValue={flight?.experimentId}
          options={experiments.map((item) => ({
            value: item.id,
            label: item.title,
          }))}
        />
        <TextSelect
          label="Field"
          name="fieldId"
          allowEmpty
          emptyLabel="No field"
          defaultValue={flight?.fieldId}
          options={fields.map((item) => ({
            value: item.id,
            label: item.name,
          }))}
        />
      </div>
      <TextTextarea
        label="Notes"
        name="notes"
        defaultValue={flight?.notes ?? undefined}
      />
    </RecordForm>
  );
}
