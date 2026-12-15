import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/roles";

function isRole(value: unknown): value is Role {
  return value === Role.ADMIN || value === Role.EDITOR || value === Role.VIEWER;
}

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  let adminId: string;
  try {
    const session = await requireAdmin();
    adminId = session.user.id;
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNAUTHORIZED";
    return NextResponse.json(
      { error: message },
      { status: message === "FORBIDDEN" ? 403 : 401 },
    );
  }

  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  if (!isRole(body?.role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target || target.revokedAt) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (target.id === adminId && body.role !== Role.ADMIN) {
    return NextResponse.json(
      { error: "You cannot remove your own admin role" },
      { status: 400 },
    );
  }

  const user = await prisma.user.update({
    where: { id },
    data: { role: body.role },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      invitedAt: true,
      lastSeenAt: true,
      revokedAt: true,
    },
  });

  return NextResponse.json({ user });
}

export async function DELETE(_request: Request, context: RouteContext) {
  let adminId: string;
  try {
    const session = await requireAdmin();
    adminId = session.user.id;
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNAUTHORIZED";
    return NextResponse.json(
      { error: message },
      { status: message === "FORBIDDEN" ? 403 : 401 },
    );
  }

  const { id } = await context.params;
  if (id === adminId) {
    return NextResponse.json(
      { error: "You cannot revoke your own access" },
      { status: 400 },
    );
  }

  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const user = await prisma.user.update({
    where: { id },
    data: { revokedAt: new Date() },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      invitedAt: true,
      lastSeenAt: true,
      revokedAt: true,
    },
  });

  // Drop sessions so revoked users are signed out
  await prisma.session.deleteMany({ where: { userId: id } });

  return NextResponse.json({ user });
}
