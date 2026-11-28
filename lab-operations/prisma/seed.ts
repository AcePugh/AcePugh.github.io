import { PrismaClient, Role } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) {
    console.log("Skipping seed: set ADMIN_EMAIL to create the first admin.");
    return;
  }

  const password = process.env.DEV_ADMIN_PASSWORD?.trim();
  const passwordHash = password ? await hash(password, 10) : undefined;

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      role: Role.ADMIN,
      revokedAt: null,
      ...(passwordHash ? { passwordHash } : {}),
    },
    create: {
      email: adminEmail,
      name: "Admin",
      role: Role.ADMIN,
      ...(passwordHash ? { passwordHash } : {}),
    },
  });

  console.log(`Seeded admin: ${admin.email} (${admin.role})`);
  if (passwordHash) {
    console.log("Dev credentials password set from DEV_ADMIN_PASSWORD.");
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
