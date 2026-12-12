import { inspectDatabaseUrl } from "./db-info";

let ran = false;

/**
 * Logs which datastore this process is configured to use.
 * Safe to call on every cold start (Render spin-up / deploy).
 */
export function logDatabaseStartupCheck(): void {
  if (ran) return;
  ran = true;

  const info = inspectDatabaseUrl(process.env.DATABASE_URL);
  const authSecretConfigured = Boolean(
    process.env.AUTH_SECRET || process.env.AUTH_SECRET_1,
  );

  const summary = {
    kind: info.kind,
    host: info.host,
    database: info.database,
    ephemeralRisk: info.ephemeralRisk,
    looksLikeRenderPostgres: info.looksLikeRenderPostgres,
    looksLikeRenderInternalHost: info.looksLikeRenderInternalHost,
    authSecretConfigured,
    authUrl: process.env.AUTH_URL || process.env.NEXTAUTH_URL || null,
  };

  console.info("[lab-operations] database startup check", summary);

  for (const warning of info.warnings) {
    console.warn(`[lab-operations] DATABASE WARNING: ${warning}`);
  }

  if (!authSecretConfigured) {
    console.warn(
      "[lab-operations] AUTH_SECRET is missing. Set a stable secret on the Render web service or sessions will not survive restarts.",
    );
  }

  if (info.ephemeralRisk) {
    console.error(
      "[lab-operations] DATA LOSS RISK: datastore looks ephemeral or misconfigured. Users/admin will disappear after Render restarts, redeploys, or free-Postgres expiry. Fix DATABASE_URL to a persistent Postgres (Render paid Postgres or external Neon/Supabase).",
    );
  }
}
