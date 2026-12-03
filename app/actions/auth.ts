"use server";

import { hash } from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { AuthFormState } from "@/types/auth";
import { z } from "zod";

const registrationSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email("Enter a valid email address.")
      .transform((email) => email.toLowerCase()),
    password: z
      .string()
      .refine((password) => Array.from(password).length >= 8, {
        message: "Use at least 8 characters.",
      })
      .refine((password) => new TextEncoder().encode(password).length <= 72, {
        message: "Password must be 72 bytes or fewer.",
      }),
    confirmPassword: z.string(),
    role: z.enum(["CLIENT", "DEVELOPER"]),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .transform((email) => email.toLowerCase()),
  password: z
    .string()
    .min(1, "Enter your password.")
    .refine((password) => new TextEncoder().encode(password).length <= 72),
});

function getFieldErrors(
  errors: Record<string, string[] | undefined>,
): AuthFormState["fieldErrors"] {
  return {
    email: errors.email?.[0],
    password: errors.password?.[0],
    confirmPassword: errors.confirmPassword?.[0],
    role: errors.role?.[0],
  };
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

export async function registerAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = registrationSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    role: formData.get("role"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      fieldErrors: getFieldErrors(parsed.error.flatten().fieldErrors),
    };
  }

  try {
    const passwordHash = await hash(parsed.data.password, 12);

    await prisma.userAccount.create({
      data: {
        email: parsed.data.email,
        passwordHash,
        role: parsed.data.role,
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return {
        status: "error",
        message: "An account with this email already exists.",
        fieldErrors: { email: "Use a different email address." },
      };
    }

    return {
      status: "error",
      message: "We couldn't create your account. Please try again later.",
    };
  }

  redirect("/login?registered=1");
}

export async function loginAction(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please enter a valid email address and password.",
      fieldErrors: getFieldErrors(parsed.error.flatten().fieldErrors),
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return {
          status: "error",
          message: "Invalid email or password.",
        };
      }

      return {
        status: "error",
        message: "Sign in is temporarily unavailable. Please try again.",
      };
    }

    throw error;
  }

  return {
    status: "error",
    message: "Sign in could not be completed. Please try again.",
  };
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
