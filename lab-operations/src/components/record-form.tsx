"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/lib/action-result";
import { FormMessage } from "@/components/form-message";
import { SubmitButton, fieldClassName, labelClassName } from "@/components/ui";

type Action = (
  prev: ActionResult | null,
  formData: FormData,
) => Promise<ActionResult>;

export function RecordForm({
  action,
  children,
  submitLabel,
}: {
  action: Action;
  children: React.ReactNode;
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-4 p-4">
      {children}
      <FormMessage error={state && !state.ok ? state.error : null} />
      <SubmitButton>{submitLabel}</SubmitButton>
    </form>
  );
}

export function TextInput({
  label,
  name,
  type = "text",
  required,
  defaultValue,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  defaultValue?: string;
  placeholder?: string;
}) {
  return (
    <label className={labelClassName}>
      <span>{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className={fieldClassName}
      />
    </label>
  );
}

export function TextTextarea({
  label,
  name,
  defaultValue,
  rows = 4,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  rows?: number;
}) {
  return (
    <label className={labelClassName}>
      <span>{label}</span>
      <textarea
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        className={fieldClassName}
      />
    </label>
  );
}

export function TextSelect({
  label,
  name,
  options,
  defaultValue,
  allowEmpty,
  emptyLabel = "None",
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[];
  defaultValue?: string | null;
  allowEmpty?: boolean;
  emptyLabel?: string;
}) {
  return (
    <label className={labelClassName}>
      <span>{label}</span>
      <select
        name={name}
        defaultValue={defaultValue ?? ""}
        className={fieldClassName}
      >
        {allowEmpty ? <option value="">{emptyLabel}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function FieldCheckboxGroup({
  fields,
  selectedIds = [],
}: {
  fields: { id: string; name: string }[];
  selectedIds?: string[];
}) {
  if (fields.length === 0) {
    return (
      <p className="text-sm text-[var(--muted)]">
        No fields yet. Create a field first to link it here.
      </p>
    );
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Linked fields</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {fields.map((field) => (
          <label
            key={field.id}
            className="flex items-center gap-2 rounded border border-[var(--border)] px-3 py-2 text-sm"
          >
            <input
              type="checkbox"
              name="fieldIds"
              value={field.id}
              defaultChecked={selectedIds.includes(field.id)}
            />
            <span>{field.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
