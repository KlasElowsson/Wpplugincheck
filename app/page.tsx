import { DirectoryExplorer } from "@/components/directory-explorer";
import { NewsletterForm } from "@/components/newsletter-form";
import { logError } from "@/lib/db";
import { listEntries } from "@/lib/plugins";
import type { PluginEntry } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let plugins: PluginEntry[] = [];
  let loadError = false;

  try {
    plugins = await listEntries();
  } catch (error) {
    loadError = true;
    await logError("/", error);
  }

  const securityCount = plugins.filter((plugin) => plugin.status === "closed_security").length;

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-5">
      <div className="mb-4">
        <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
          Closed and stale WordPress plugins
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
          Search flagged plugins and jump straight to a maintained replacement.
          {plugins.length
            ? ` ${plugins.length} plugins tracked, including ${securityCount} security closures.`
            : ""}
        </p>
      </div>

      {loadError ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          The directory is temporarily unavailable. Please try again shortly.
        </div>
      ) : (
        <DirectoryExplorer plugins={plugins} />
      )}

      <div className="mt-6">
        <NewsletterForm source="home" />
      </div>
    </main>
  );
}
