import { Role } from "@prisma/client";
import { hash } from "bcryptjs";
import { prisma } from "./prisma";

/**
 * Additive only: creates ADMIN_EMAIL if missing, or restores role/un-revokes.
 * Never deletes users or truncates tables.
 */
export async function ensureAdminFromEnv(): Promise<{
  email: string;
  created: boolean;
  updated: boolean;
} | null> {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail) return null;

  const password =
    process.env.ADMIN_PASSWORD?.trim() ||
    process.env.DEV_ADMIN_PASSWORD?.trim() ||
    "";
  const passwordHash = password ? await hash(password, 10) : undefined;

  const existing = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!existing) {
    await prisma.user.create({
      data: {
        email: adminEmail,
        name: "Admin",
        role: Role.ADMIN,
        ...(passwordHash ? { passwordHash } : {}),
      },
    });
    return { email: adminEmail, created: true, updated: false };
  }

  const needsUpdate =
    existing.role !== Role.ADMIN ||
    existing.revokedAt !== null ||
    Boolean(passwordHash);

  if (!needsUpdate) {
    return { email: adminEmail, created: false, updated: false };
  }

  await prisma.user.update({
    where: { email: adminEmail },
    data: {
      role: Role.ADMIN,
      revokedAt: null,
      ...(passwordHash ? { passwordHash } : {}),
    },
  });

  return { email: adminEmail, created: false, updated: true };
}

export async function countUsers(): Promise<number> {
  return prisma.user.count();
}
