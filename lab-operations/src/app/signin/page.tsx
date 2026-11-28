import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SignInForm } from "@/components/sign-in-form";

export default async function SignInPage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/app");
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
      </div>
      <div className="rounded border border-[var(--border)] bg-[var(--panel)] p-6 shadow-sm">
        <SignInForm />
      </div>
      <p className="text-center text-sm text-[var(--muted)]">
        Need access? Ask an admin to invite your email.{" "}
        <Link href="/" className="underline">
          Home
        </Link>
      </p>
    </main>
  );
}
