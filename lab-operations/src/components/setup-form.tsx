"use client";

import { useActionState } from "react";
import type { ActionResult } from "@/lib/action-result";
import { FormMessage } from "@/components/form-message";
import { SubmitButton } from "@/components/ui";

type Action = (
  prev: ActionResult | null,
  formData: FormData,
) => Promise<ActionResult>;

export function SetupForm({
  action,
  adminEmail,
}: {
  action: Action;
  adminEmail: string;
}) {
  const [state, formAction] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-4">
      <p className="text-sm text-[var(--muted)]">
        This creates a single admin for{" "}
        <span className="font-medium text-[var(--foreground)]">{adminEmail}</span>{" "}
        in the database this deployment is connected to. It never runs when
        users already exist.
      </p>
      <FormMessage error={state && !state.ok ? state.error : null} />
      <SubmitButton>Create admin</SubmitButton>
    </form>
  );
}
