import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { countUsers } from "@/lib/ensure-admin";
import { SignInForm } from "@/components/sign-in-form";

export const dynamic = "force-dynamic";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ bootstrapped?: string }>;
}) {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/app");
  }

  const params = await searchParams;
  let emptyDatabase = false;
  try {
    emptyDatabase = (await countUsers()) === 0;
  } catch {
    emptyDatabase = false;
  }

  // Expired sessions stay on sign-in. Create-admin is only offered when the
  // users table is actually empty — never when the session is merely invalid.
  if (emptyDatabase) {
    redirect("/setup");
  }

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-6 px-4 py-16">
      <div className="space-y-2 text-center">
        <p className="font-[family-name:var(--font-fraunces)] text-3xl font-semibold tracking-tight">
          Lab Operations
        </p>
        <p className="text-[var(--muted)]">
          Invite-only access. Use a magic link or your assigned password.
        </p>
        {params.bootstrapped ? (
          <p className="text-sm text-[var(--accent)]">
            Admin created. Sign in with your magic link or password.
          </p>
        ) : null}
      </div>
      <div className="rounded border border-[var(--border)] bg-[var(--panel)] p-6 shadow-sm">
        <SignInForm />
      </div>
      <p className="text-center text-sm text-[var(--muted)]">
        Need access? Ask an admin to invite your email.{" "}
        <Link href="/api/system-status" className="underline">
          System status
        </Link>
      </p>
    </main>
  );
}
