export default function DevelopersLoading() {
  return (
    <main
      className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-12 sm:px-8"
      role="status"
      aria-live="polite"
    >
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Loading developer profiles...
      </p>
    </main>
  );
}
