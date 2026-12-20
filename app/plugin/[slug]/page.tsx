import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NewsletterForm } from "@/components/newsletter-form";
import { PluginCard } from "@/components/plugin-card";
import { ReplacementCard } from "@/components/replacement-card";
import { StatusBadge } from "@/components/status-badge";
import { logError } from "@/lib/db";
import { formatDate, formatInstalls } from "@/lib/format";
import { getEntryBySlug, listRelatedEntries } from "@/lib/plugins";

export const dynamic = "force-dynamic";

type PluginPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PluginPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const plugin = await getEntryBySlug(slug);
    if (!plugin) {
      return { title: "Plugin not found" };
    }
    return {
      title: `${plugin.name} replacement`,
      description:
        plugin.summary ??
        `${plugin.name} is flagged on WP Plugin Check. See vetted WordPress replacements.`,
    };
  } catch {
    return {
      title: "Plugin details",
      description: "WordPress plugin health details and vetted replacements.",
    };
  }
}

export default async function PluginPage({ params }: PluginPageProps) {
  const { slug } = await params;
  let plugin;
  try {
    plugin = await getEntryBySlug(slug);
  } catch (error) {
    await logError(`/plugin/${slug}`, error);
    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm">
          This plugin page is temporarily unavailable.
        </p>
      </main>
    );
  }

  if (!plugin) notFound();

  let related: Awaited<ReturnType<typeof listRelatedEntries>> = [];
  try {
    related = await listRelatedEntries(plugin.category, plugin.slug);
  } catch (error) {
    await logError(`/plugin/${slug}/related`, error);
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6">
      <p className="text-sm text-stone-500">
        <Link href="/" className="hover:text-teal-800">
          Directory
        </Link>{" "}
        / {plugin.category}
      </p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{plugin.name}</h1>
          <p className="mt-1 text-sm text-stone-500">{plugin.slug}</p>
        </div>
        <StatusBadge status={plugin.status} />
      </div>

      <section className="mt-5 rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-lg font-semibold">Why this plugin is flagged</h2>
        <p className="mt-2 text-sm leading-6 text-stone-700">
          {plugin.status_reason || plugin.summary}
        </p>
        {plugin.summary ? (
          <p className="mt-3 text-sm leading-6 text-stone-600">{plugin.summary}</p>
        ) : null}
        <dl className="mt-4 grid gap-3 text-sm text-stone-600 sm:grid-cols-3">
          <div>
            <dt className="font-semibold text-stone-500">Category</dt>
            <dd>{plugin.category}</dd>
          </div>
          {plugin.last_updated ? (
            <div>
              <dt className="font-semibold text-stone-500">Last updated</dt>
              <dd>{formatDate(plugin.last_updated)}</dd>
            </div>
          ) : null}
          {plugin.active_installs != null ? (
            <div>
              <dt className="font-semibold text-stone-500">Active installs</dt>
              <dd>{formatInstalls(plugin.active_installs)}</dd>
            </div>
          ) : null}
        </dl>
        {plugin.wp_org_url ? (
          <a
            href={plugin.wp_org_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex text-sm font-semibold text-teal-800 hover:underline"
          >
            View original plugin on WordPress.org →
          </a>
        ) : null}
      </section>

      <section className="mt-6">
        <h2 className="text-2xl font-semibold">Vetted replacements</h2>
        <div className="mt-3 grid gap-3">
          {plugin.replacements.map((replacement) => (
            <ReplacementCard key={replacement.slug} replacement={replacement} />
          ))}
        </div>
      </section>

      <div className="mt-6">
        <NewsletterForm source={`plugin:${plugin.slug}`} compact />
      </div>

      {related.length ? (
        <section className="mt-8">
          <h2 className="text-2xl font-semibold">Related {plugin.category} plugins</h2>
          <div className="mt-3 grid gap-3">
            {related.map((entry) => (
              <PluginCard key={entry.slug} plugin={entry} />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
