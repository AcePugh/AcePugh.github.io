import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/roles";
import { PeopleManager, type PersonRow } from "@/components/people-manager";

export default async function PeoplePage() {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    redirect("/app");
  }

  const users = await prisma.user.findMany({
    orderBy: [{ revokedAt: "asc" }, { invitedAt: "desc" }],
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      invitedAt: true,
      lastSeenAt: true,
      revokedAt: true,
    },
  });

  const initialUsers: PersonRow[] = users.map((user) => ({
    ...user,
    invitedAt: user.invitedAt.toISOString(),
    lastSeenAt: user.lastSeenAt?.toISOString() ?? null,
    revokedAt: user.revokedAt?.toISOString() ?? null,
  }));

  return (
    <section className="space-y-4">
      <div>
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl font-semibold tracking-tight">
          People
        </h1>
        <p className="text-[var(--muted)]">
          Invite teammates, set roles, and revoke access. Invite-only — no public
          signup.
        </p>
      </div>
      <PeopleManager initialUsers={initialUsers} />
    </section>
  );
}
