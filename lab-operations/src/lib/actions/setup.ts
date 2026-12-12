"use server";

import { redirect } from "next/navigation";
import { actionError, type ActionResult } from "@/lib/action-result";
import { inspectDatabaseUrl } from "@/lib/db-info";
import { countUsers, ensureAdminFromEnv } from "@/lib/ensure-admin";

/**
 * First-run only. Refuses to run when any users already exist so an expired
 * session can never look like "create admin again".
 */
export async function bootstrapAdmin(
  ..._args: [ActionResult | null, FormData]
): Promise<ActionResult> {
  void _args;
  try {
    const db = inspectDatabaseUrl(process.env.DATABASE_URL);
    if (db.ephemeralRisk) {
      return {
        ok: false,
        error:
          db.warnings[0] ||
          "DATABASE_URL looks ephemeral. Point it at persistent Postgres on Render before creating an admin.",
      };
    }

    const existing = await countUsers();
    if (existing > 0) {
      return {
        ok: false,
        error:
          "Users already exist in this database. Sign in instead — an expired session is not an empty database. Check /api/system-status if sign-in fails.",
      };
    }

    if (!process.env.ADMIN_EMAIL?.trim()) {
      return {
        ok: false,
        error: "Set ADMIN_EMAIL in the environment, then retry.",
      };
    }

    const result = await ensureAdminFromEnv();
    if (!result) {
      return { ok: false, error: "ADMIN_EMAIL is not configured." };
    }

    redirect("/signin?bootstrapped=1");
  } catch (error) {
    if (typeof error === "object" && error && "digest" in error) throw error;
    return actionError(error, "Could not create admin");
  }
}
