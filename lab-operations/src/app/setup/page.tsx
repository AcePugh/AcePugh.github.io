import Link from "next/link";
import { redirect } from "next/navigation";
import { bootstrapAdmin } from "@/lib/actions/setup";
import { redactDatabaseUrl } from "@/lib/db-info";
import { countUsers } from "@/lib/ensure-admin";
import { SetupForm } from "@/components/setup-form";
import { Panel } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function SetupPage() {
  let userCount = -1;
  let dbError: string | null = null;

  try {
    userCount = await countUsers();
  } catch (error) {
    dbError = error instanceof Error ? error.message : "Database unreachable";
  }

  // Critical: expired/invalid sessions must NOT land here as "create admin".
  if (userCount > 0) {
    redirect("/signin");
  }

  const db = redactDatabaseUrl(process.env.DATABASE_URL);
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() || "";

  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-6 px-4 py-16">
      <div className="space-y-2 text-center">
        <p className="font-[family-name:var(--font-fraunces)] text-3xl font-semibold tracking-tight">
          First-time setup
        </p>
        <p className="text-[var(--muted)]">
          Only available when the users table is empty on this database.
        </p>
      </div>

      <Panel className="space-y-4 p-6">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--muted)]">Database host</dt>
            <dd className="text-right font-mono text-xs">{db.host ?? "not set"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--muted)]">Database name</dt>
            <dd className="text-right font-mono text-xs">
              {db.database ?? "—"}
            </dd>
          </div>
        </dl>

        {dbError ? (
          <p className="text-sm text-red-700" role="alert">
            Cannot reach the database: {dbError}. Fix DATABASE_URL in Vercel
            Production, then reload.
          </p>
        ) : !adminEmail ? (
          <p className="text-sm text-red-700" role="alert">
            Set <code>ADMIN_EMAIL</code> in the environment for this deployment,
            redeploy, then return here.
          </p>
        ) : (
          <SetupForm action={bootstrapAdmin} adminEmail={adminEmail} />
        )}
      </Panel>

      <p className="text-center text-sm text-[var(--muted)]">
        Already set up?{" "}
        <Link href="/signin" className="underline">
          Sign in
        </Link>{" "}
        ·{" "}
        <Link href="/api/system-status" className="underline">
          System status
        </Link>
      </p>
    </main>
  );
}
