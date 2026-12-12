import { NextResponse } from "next/server";
import { redactDatabaseUrl } from "@/lib/db-info";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Safe, credential-free diagnostics for "which DB is this deployment using?"
 * Does not expose connection strings, secrets, or email addresses.
 */
export async function GET() {
  const db = redactDatabaseUrl(process.env.DATABASE_URL);
  const authSecretConfigured = Boolean(
    process.env.AUTH_SECRET || process.env.AUTH_SECRET_1,
  );
  const authUrl = process.env.AUTH_URL || process.env.NEXTAUTH_URL || null;
  const adminEmailConfigured = Boolean(process.env.ADMIN_EMAIL?.trim());

  let dbReachable = false;
  let userCount: number | null = null;
  let adminCount: number | null = null;
  let dbError: string | null = null;

  try {
    userCount = await prisma.user.count();
    adminCount = await prisma.user.count({
      where: { role: "ADMIN", revokedAt: null },
    });
    dbReachable = true;
  } catch (error) {
    dbError = error instanceof Error ? error.message : "database query failed";
  }

  return NextResponse.json({
    ok: dbReachable && authSecretConfigured,
    database: {
      ...db,
      reachable: dbReachable,
      error: dbError,
    },
    users: {
      total: userCount,
      activeAdmins: adminCount,
      empty: dbReachable ? userCount === 0 : null,
    },
    auth: {
      secretConfigured: authSecretConfigured,
      authUrlHost: (() => {
        if (!authUrl) return null;
        try {
          return new URL(authUrl).host;
        } catch {
          return "(invalid AUTH_URL)";
        }
      })(),
      adminEmailConfigured,
    },
    hint:
      dbReachable && userCount === 0
        ? "Users table is empty on this database. Open /setup once, or run npm run db:seed against THIS same DATABASE_URL."
        : dbReachable && adminCount === 0
          ? "Users exist but no active admin. Set ADMIN_EMAIL and run db:seed, or promote a user in SQL."
          : !authSecretConfigured
            ? "AUTH_SECRET is missing. Set a stable Production secret in Vercel or sessions will not persist."
            : "Compare database.host above with the Neon/Vercel dashboard host for Production.",
  });
}
