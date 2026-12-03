import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevConnect",
  description:
    "A secure platform connecting independent developers with clients seeking technical services.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col antialiased">
        <header className="border-b border-zinc-200 dark:border-zinc-800">
          <nav
            aria-label="Primary navigation"
            className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-8"
          >
            <Link
              href="/"
              className="text-lg font-semibold text-zinc-950 dark:text-zinc-50"
            >
              DevConnect
            </Link>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              <Link
                href="/"
                className="hover:text-blue-700 dark:hover:text-blue-400"
              >
                Home
              </Link>
              <Link
                href="/developers"
                className="hover:text-blue-700 dark:hover:text-blue-400"
              >
                Developers
              </Link>
              <Link
                href="/login"
                className="hover:text-blue-700 dark:hover:text-blue-400"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="hover:text-blue-700 dark:hover:text-blue-400"
              >
                Register
              </Link>
              <Link
                href="/dashboard"
                className="hover:text-blue-700 dark:hover:text-blue-400"
              >
                Dashboard
              </Link>
            </div>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
