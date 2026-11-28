"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/signin" })}
      className="rounded border border-[var(--border)] px-2 py-1 text-[var(--foreground)] hover:bg-[var(--accent-soft)]"
    >
      Sign out
    </button>
  );
}
