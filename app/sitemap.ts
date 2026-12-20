import type { MetadataRoute } from "next";
import seedPlugins from "@/data/seed-plugins.json";
import { listEntries } from "@/lib/plugins";
import { getSiteUrl } from "@/lib/site";
import type { SeedPlugin } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/submit`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/sponsor`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  let slugs = (seedPlugins as SeedPlugin[]).map((plugin) => plugin.slug);
  try {
    const entries = await listEntries();
    if (entries.length) slugs = entries.map((entry) => entry.slug);
  } catch {
    // Build and crawlers still get the verified seed URLs if the database is unavailable.
  }

  return [
    ...staticRoutes,
    ...slugs.map((slug) => ({
      url: `${siteUrl}/plugin/${slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
