export type ActionResult =
  | { ok: true }
  | { ok: false; error: string };

export function actionError(error: unknown, fallback: string): ActionResult {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return { ok: false, error: "Sign in required" };
    }
    if (error.message === "FORBIDDEN") {
      return { ok: false, error: "You do not have permission to do that" };
    }
    return { ok: false, error: error.message || fallback };
  }
  return { ok: false, error: fallback };
}
