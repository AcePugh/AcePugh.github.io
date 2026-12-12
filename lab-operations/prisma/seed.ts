import { ensureAdminFromEnv } from "../src/lib/ensure-admin";
import { prisma } from "../src/lib/prisma";

/**
 * Additive seed only. Never truncates tables or deletes non-admin users.
 * Safe to re-run: upserts ADMIN_EMAIL as an active admin.
 */
async function main() {
  const result = await ensureAdminFromEnv();
  if (!result) {
    console.log("Skipping seed: set ADMIN_EMAIL to create the first admin.");
    return;
  }

  const total = await prisma.user.count();
  console.log(
    `Admin ${result.email}: created=${result.created} updated=${result.updated}. Total users in this DB: ${total}.`,
  );
  if (process.env.ADMIN_PASSWORD || process.env.DEV_ADMIN_PASSWORD) {
    console.log("Password hash set from ADMIN_PASSWORD / DEV_ADMIN_PASSWORD.");
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
