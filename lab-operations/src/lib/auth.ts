import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Credentials from "next-auth/providers/credentials";
import Resend from "next-auth/providers/resend";
import { compare } from "bcryptjs";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";

async function findActiveInvite(email: string) {
  return prisma.user.findFirst({
    where: {
      email: email.toLowerCase(),
      revokedAt: null,
    },
  });
}

const sessionMaxAge = 60 * 60 * 24 * 30; // 30 days

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
    maxAge: sessionMaxAge,
  },
  jwt: {
    maxAge: sessionMaxAge,
  },
  providers: [
    Resend({
      // Placeholder lets local/dev work without Resend; links go to the console.
      apiKey: process.env.RESEND_API_KEY || "dev-no-key",
      from: process.env.EMAIL_FROM || "Lab Operations <onboarding@resend.dev>",
      sendVerificationRequest: async ({ identifier, url, provider }) => {
        const invite = await findActiveInvite(identifier);
        if (!invite) {
          throw new Error("Invite required");
        }

        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
          console.log("\n=== Lab Operations magic link (dev) ===");
          console.log(`To: ${identifier}`);
          console.log(`URL: ${url}`);
          console.log("======================================\n");
          return;
        }

        const response = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: provider.from,
            to: identifier,
            subject: "Sign in to Lab Operations",
            html: `<p>Click to sign in to Lab Operations:</p><p><a href="${url}">${url}</a></p>`,
            text: `Sign in to Lab Operations: ${url}`,
          }),
        });

        if (!response.ok) {
          const body = await response.text();
          throw new Error(`Resend error: ${response.status} ${body}`);
        }
      },
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const email =
          typeof credentials?.email === "string"
            ? credentials.email.trim().toLowerCase()
            : "";
        const password =
          typeof credentials?.password === "string" ? credentials.password : "";

        if (!email || !password) {
          return null;
        }

        const user = await findActiveInvite(email);
        if (!user?.passwordHash) {
          return null;
        }

        const valid = await compare(password, user.passwordHash);
        if (!valid) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, email }) {
      if (!user.email) return false;

      if (email?.verificationRequest) {
        return Boolean(await findActiveInvite(user.email));
      }

      const invite = await findActiveInvite(user.email);
      if (!invite) return false;

      await prisma.user.update({
        where: { id: invite.id },
        data: { lastSeenAt: new Date() },
      });

      return true;
    },
    async jwt({ token, user }) {
      const email = (user?.email || token.email || "").toString().toLowerCase();
      if (!email) return token;

      try {
        const dbUser = await findActiveInvite(email);
        if (dbUser) {
          token.id = dbUser.id;
          token.role = dbUser.role;
          token.email = dbUser.email;
          token.name = dbUser.name;
          return token;
        }

        // Only clear role/id when the DB successfully says the user is gone/revoked.
        // Do not clear on transient connection failures (caught below).
        if (token.id || token.role) {
          token.id = undefined;
          token.role = undefined;
        }
      } catch (error) {
        // Keep existing token claims if Postgres is briefly unreachable.
        console.error("jwt callback: user lookup failed; keeping session claims", error);
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as Role;
      }
      return session;
    },
  },
  trustHost: true,
});
