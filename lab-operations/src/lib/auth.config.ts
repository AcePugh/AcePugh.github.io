import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe Auth.js config used by middleware.
 * Providers and Prisma live in auth.ts (Node runtime).
 */
export const authConfig = {
  pages: {
    signIn: "/signin",
    error: "/signin",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const needsAuth =
        pathname.startsWith("/app") || pathname.startsWith("/api/people");
      if (!needsAuth) return true;
      return Boolean(auth?.user);
    },
  },
} satisfies NextAuthConfig;
