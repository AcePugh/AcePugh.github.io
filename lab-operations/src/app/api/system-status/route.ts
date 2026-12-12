import { NextResponse } from "next/server";
import { inspectDatabaseUrl } from "@/lib/db-info";
import { logDatabaseStartupCheck } from "@/lib/db-startup-check";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * Safe, credential-free diagnostics for "which DB is this deployment using?"
 * Does not expose connection strings, secrets, or email addresses.
 */
export async function GET() {
  logDatabaseStartupCheck();

  const db = inspectDatabaseUrl(process.env.DATABASE_URL);
  const authSecretConfigured = Boolean(
    process.env.AUTH_SECRET || process.env.AUTH_SECRET_1,
  );
  const authUrl = process.env.AUTH_URL || process.env.NEXTAUTH_URL || null;
  const adminEmailConfigured = Boolean(process.env.ADMIN_EMAIL?.trim());
  const onRender = Boolean(
    process.env.RENDER || process.env.RENDER_SERVICE_ID || process.env.RENDER_EXTERNAL_URL,
  );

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

  const hint = (() => {
    if (db.ephemeralRisk) {
      return db.warnings[0] ||
        "Datastore looks ephemeral. On Render, use a persistent Postgres DATABASE_URL (not SQLite/local files). A $7 web service does not include lasting Postgres.";
    }
    if (!authSecretConfigured) {
      return "AUTH_SECRET is missing on this service. Set a stable value in the Render web service Environment tab.";
    }
    if (dbReachable && userCount === 0) {
      return "Users table is empty on this database. Open /setup once, or run db:seed against THIS same DATABASE_URL.";
    }
    if (dbReachable && adminCount === 0) {
      return "Users exist but no active admin. Set ADMIN_EMAIL and run db:seed, or promote a user in SQL.";
    }
    if (onRender || db.looksLikeRenderPostgres) {
      return "Compare database.host with the Render Postgres instance linked to this web service (Info → Connections). Free Render Postgres expires/deletes; the Starter web plan does not upgrade the database.";
    }
    return "Compare database.host above with the Postgres instance this web service is supposed to use.";
  })();

  return NextResponse.json({
    ok: dbReachable && authSecretConfigured && !db.ephemeralRisk,
    platform: {
      renderDetected: onRender,
      renderExternalUrl: process.env.RENDER_EXTERNAL_URL || null,
    },
    database: {
      configured: db.configured,
      kind: db.kind,
      protocol: db.protocol,
      host: db.host,
      database: db.database,
      usesPooler: db.usesPooler,
      looksLikeRenderPostgres: db.looksLikeRenderPostgres,
      looksLikeRenderInternalHost: db.looksLikeRenderInternalHost,
      ephemeralRisk: db.ephemeralRisk,
      warnings: db.warnings,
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
    hint,
  });
}
