import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
export { roleLabel } from "@/lib/role-labels";

export type AppRole = Role;

export function canView(role: AppRole | null | undefined): boolean {
  return role === Role.ADMIN || role === Role.EDITOR || role === Role.VIEWER;
}

export function canEdit(role: AppRole | null | undefined): boolean {
  return role === Role.ADMIN || role === Role.EDITOR;
}

export function isAdmin(role: AppRole | null | undefined): boolean {
  return role === Role.ADMIN;
}

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id || !session.user.role || !canView(session.user.role)) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function requireEditor() {
  const session = await requireSession();
  if (!canEdit(session.user.role)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export async function requireAdmin() {
  const session = await requireSession();
  if (!isAdmin(session.user.role)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}
