import { Role } from "@prisma/client";

export function roleLabel(role: Role): string {
  switch (role) {
    case Role.ADMIN:
      return "Admin";
    case Role.EDITOR:
      return "Editor";
    case Role.VIEWER:
      return "Viewer";
  }
}
