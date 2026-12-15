"use client";

import { useTransition } from "react";

export function DeleteButton({
  label = "Delete",
  confirmMessage,
  action,
}: {
  label?: string;
  confirmMessage: string;
  action: () => Promise<{ ok: boolean; error?: string } | void>;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!window.confirm(confirmMessage)) return;
        startTransition(async () => {
          const result = await action();
          if (result && result.ok === false && result.error) {
            window.alert(result.error);
          }
        });
      }}
      className="rounded border border-red-200 px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-60"
    >
      {pending ? "Deleting…" : label}
    </button>
  );
}
