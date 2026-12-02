import type { Metadata } from "next";
import { Suspense } from "react";
import { DeveloperDirectory } from "@/components/developers/DeveloperDirectory";
import { getPublicDeveloperProfiles } from "@/lib/developerProfiles";

export const metadata: Metadata = {
  title: "Developer Directory | DevConnect",
  description: "Browse public developer profiles.",
};

async function DeveloperDirectoryContent() {
  const developers = await getPublicDeveloperProfiles();

  return <DeveloperDirectory developers={developers} />;
}

export default function DevelopersPage() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-12 sm:px-8 sm:py-16">
      <header className="mb-8">
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">
          Developer directory
        </h1>
        <p className="mt-3 max-w-2xl text-zinc-600 dark:text-zinc-400">
          Browse developers and filter profiles by their skills.
        </p>
      </header>

      <Suspense
        fallback={
          <p
            className="py-10 text-center text-sm text-zinc-600 dark:text-zinc-400"
            role="status"
            aria-live="polite"
          >
            Loading developer profiles...
          </p>
        }
      >
        <DeveloperDirectoryContent />
      </Suspense>
    </main>
  );
}
