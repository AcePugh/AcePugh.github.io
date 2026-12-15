import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/roles";

function isRole(value: unknown): value is Role {
  return value === Role.ADMIN || value === Role.EDITOR || value === Role.VIEWER;
}

export async function GET() {
  try {
    await requireAdmin();
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNAUTHORIZED";
    return NextResponse.json(
      { error: message },
      { status: message === "FORBIDDEN" ? 403 : 401 },
    );
  }

  const users = await prisma.user.findMany({
    orderBy: [{ revokedAt: "asc" }, { invitedAt: "desc" }],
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

  return NextResponse.json({ users });
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNAUTHORIZED";
    return NextResponse.json(
      { error: message },
      { status: message === "FORBIDDEN" ? 403 : 401 },
    );
  }

  const body = await request.json().catch(() => null);
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const name = typeof body?.name === "string" ? body.name.trim() : undefined;
  const role = isRole(body?.role) ? body.role : Role.VIEWER;

  if (!email || !email.includes("@")) {
    return NextResponse.json({ error: "Valid email required" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing && !existing.revokedAt) {
    return NextResponse.json(
      { error: "User already invited" },
      { status: 409 },
    );
  }

  const user = existing
    ? await prisma.user.update({
        where: { email },
        data: {
          role,
          name: name || existing.name,
          revokedAt: null,
          invitedAt: new Date(),
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          invitedAt: true,
          lastSeenAt: true,
          revokedAt: true,
        },
      })
    : await prisma.user.create({
        data: {
          email,
          name: name || null,
          role,
        },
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

  return NextResponse.json({ user }, { status: existing ? 200 : 201 });
}
