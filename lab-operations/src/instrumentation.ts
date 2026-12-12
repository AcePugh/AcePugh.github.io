export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { logDatabaseStartupCheck } = await import("@/lib/db-startup-check");
    logDatabaseStartupCheck();
  }
}
