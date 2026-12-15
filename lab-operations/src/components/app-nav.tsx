import Link from "next/link";
import { Role } from "@prisma/client";
import { SignOutButton } from "@/components/sign-out-button";

const links = [
  { href: "/app", label: "Dashboard" },
  { href: "/app/experiments", label: "Experiments" },
  { href: "/app/fields", label: "Fields" },
  { href: "/app/flights", label: "Flights" },
  { href: "/app/data-collection", label: "Data Collection" },
] as const;

export function AppNav({
  email,
  role,
}: {
  email?: string | null;
  role: Role;
}) {
  return (
    <header className="border-b border-[var(--border)] bg-[var(--panel)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/app" className="text-lg font-semibold tracking-tight">
            Lab Operations
          </Link>
          <nav className="flex flex-wrap gap-1 text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded px-2 py-1 text-[var(--muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--foreground)]"
              >
                {link.label}
              </Link>
            ))}
            {role === Role.ADMIN ? (
              <Link
                href="/app/people"
                className="rounded px-2 py-1 text-[var(--muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--foreground)]"
              >
                People
              </Link>
            ) : null}
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm text-[var(--muted)]">
          <span>{email}</span>
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
