export type DatabaseKind =
  | "postgres"
  | "sqlite-file"
  | "file"
  | "memory"
  | "missing"
  | "unknown";

export type DatabaseDiagnostics = {
  configured: boolean;
  kind: DatabaseKind;
  protocol: string | null;
  host: string | null;
  database: string | null;
  usesPooler: boolean;
  looksLikeRenderPostgres: boolean;
  looksLikeRenderInternalHost: boolean;
  ephemeralRisk: boolean;
  warnings: string[];
};

function isFileLikePath(value: string): boolean {
  return (
    value.startsWith("file:") ||
    value.endsWith(".db") ||
    value.endsWith(".sqlite") ||
    value.endsWith(".sqlite3") ||
    /(^|[\\/])(tmp|data|\.data)[\\/]/i.test(value)
  );
}

/** Redact credentials and classify the datastore for safe diagnostics. */
export function inspectDatabaseUrl(url: string | undefined): DatabaseDiagnostics {
  if (!url?.trim()) {
    return {
      configured: false,
      kind: "missing",
      protocol: null,
      host: null,
      database: null,
      usesPooler: false,
      looksLikeRenderPostgres: false,
      looksLikeRenderInternalHost: false,
      ephemeralRisk: true,
      warnings: [
        "DATABASE_URL is not set. On Render the web service will not keep users unless it points at a persistent Postgres.",
      ],
    };
  }

  const trimmed = url.trim();
  const warnings: string[] = [];

  // file:./dev.db or bare relative paths
  if (
    trimmed.startsWith("file:") ||
    (!trimmed.includes("://") && isFileLikePath(trimmed))
  ) {
    return {
      configured: true,
      kind: "sqlite-file",
      protocol: "file",
      host: null,
      database: trimmed.replace(/^file:/, ""),
      usesPooler: false,
      looksLikeRenderPostgres: false,
      looksLikeRenderInternalHost: false,
      ephemeralRisk: true,
      warnings: [
        "DATABASE_URL points at a local file database. Render’s container filesystem is ephemeral without a persistent disk — restarts, redeploys, and spin-downs wipe users.",
      ],
    };
  }

  try {
    const parsed = new URL(trimmed);
    const protocol = parsed.protocol.replace(/:$/, "");
    const database = parsed.pathname.replace(/^\//, "").split("?")[0] || null;
    const host = parsed.hostname || null;
    const looksLikeRenderPostgres =
      Boolean(host?.includes("render.com")) ||
      Boolean(host?.startsWith("dpg-"));
    const looksLikeRenderInternalHost = Boolean(
      host && /^dpg-[a-z0-9-]+-a$/.test(host),
    );
    const usesPooler =
      Boolean(host?.includes("-pooler")) ||
      parsed.searchParams.get("pgbouncer") === "true";

    let kind: DatabaseKind = "unknown";
    let ephemeralRisk = false;

    if (protocol === "sqlite" || protocol === "sqlite3") {
      kind = "sqlite-file";
      ephemeralRisk = true;
      warnings.push(
        "SQLite URL detected. On Render this is almost always wiped on restart unless you attach a paid persistent disk (not recommended — use Postgres).",
      );
    } else if (protocol === "postgresql" || protocol === "postgres") {
      kind = "postgres";
      if (host === "localhost" || host === "127.0.0.1") {
        ephemeralRisk = true;
        warnings.push(
          "Postgres host is localhost. On Render that is the container itself, not a managed database — data will not survive restarts.",
        );
      }
    } else if (protocol === "memory" || host === ":memory:") {
      kind = "memory";
      ephemeralRisk = true;
      warnings.push("In-memory database — all data is lost on process restart.");
    } else {
      kind = "unknown";
      warnings.push(
        `Unrecognized DATABASE_URL protocol “${protocol}”. Lab Operations expects postgres.`,
      );
    }

    if (looksLikeRenderPostgres) {
      warnings.push(
        "Host looks like Render Postgres. Confirm this is a paid/persistent Postgres instance — free Render Postgres is deleted after inactivity/expiry (~30 days), and upgrading only the $7 web service does not upgrade the database.",
      );
    }

    return {
      configured: true,
      kind,
      protocol,
      host,
      database,
      usesPooler,
      looksLikeRenderPostgres,
      looksLikeRenderInternalHost,
      ephemeralRisk,
      warnings,
    };
  } catch {
    if (isFileLikePath(trimmed)) {
      return {
        configured: true,
        kind: "file",
        protocol: null,
        host: null,
        database: trimmed,
        usesPooler: false,
        looksLikeRenderPostgres: false,
        looksLikeRenderInternalHost: false,
        ephemeralRisk: true,
        warnings: [
          "DATABASE_URL looks file-based but could not be parsed as a URL. On Render, file DBs are ephemeral without a persistent disk.",
        ],
      };
    }

    return {
      configured: true,
      kind: "unknown",
      protocol: null,
      host: "(unparseable DATABASE_URL)",
      database: null,
      usesPooler: false,
      looksLikeRenderPostgres: false,
      looksLikeRenderInternalHost: false,
      ephemeralRisk: true,
      warnings: ["DATABASE_URL could not be parsed."],
    };
  }
}

/** @deprecated use inspectDatabaseUrl */
export function redactDatabaseUrl(url: string | undefined) {
  const info = inspectDatabaseUrl(url);
  return {
    configured: info.configured,
    host: info.host,
    database: info.database,
    usesPooler: info.usesPooler,
  };
}
