/** Redact credentials from a Postgres URL for safe diagnostics. */
export function redactDatabaseUrl(url: string | undefined): {
  configured: boolean;
  host: string | null;
  database: string | null;
  usesPooler: boolean;
} {
  if (!url) {
    return {
      configured: false,
      host: null,
      database: null,
      usesPooler: false,
    };
  }

  try {
    const parsed = new URL(url);
    const database = parsed.pathname.replace(/^\//, "").split("?")[0] || null;
    return {
      configured: true,
      host: parsed.hostname || null,
      database,
      usesPooler:
        parsed.hostname.includes("-pooler") ||
        parsed.searchParams.get("pgbouncer") === "true",
    };
  } catch {
    return {
      configured: true,
      host: "(unparseable DATABASE_URL)",
      database: null,
      usesPooler: false,
    };
  }
}
