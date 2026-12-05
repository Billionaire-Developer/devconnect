import "server-only";

import { compare } from "bcryptjs";
import Credentials from "next-auth/providers/credentials";
import NextAuth, { AuthError } from "next-auth";
import { z } from "zod";
import type { UserRole } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const credentialsSchema = z.object({
  email: z
    .string()
    .trim()
    .email()
    .transform((email) => email.toLowerCase()),
  password: z
    .string()
    .min(1)
    .refine((password) => new TextEncoder().encode(password).length <= 72),
});

function isUserRole(role: unknown): role is UserRole {
  return role === "CLIENT" || role === "DEVELOPER";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);

        if (!parsed.success) {
          return null;
        }

        const user = await prisma.userAccount.findUnique({
          where: { email: parsed.data.email },
          select: {
            id: true,
            email: true,
            passwordHash: true,
            role: true,
          },
        });

        if (
          !user ||
          !(await compare(parsed.data.password, user.passwordHash))
        ) {
          return null;
        }

        return {
          id: user.id,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }

      return token;
    },
    session({ session, token }) {
      if (typeof token.id !== "string" || !isUserRole(token.role)) {
        throw new Error("Invalid authentication session.");
      }

      session.user.id = token.id;
      session.user.role = token.role;

      return session;
    },
  },
  logger: {
    error(error) {
      const errorType = error instanceof AuthError ? error.type : error.name;

      console.error("[auth] Error type:", errorType);
    },
  },
});
