import { ensureDatabaseReady, getSql, mapEntry, mapSponsor } from "@/lib/db";
import type { PluginEntry, SponsorWeek } from "@/lib/types";

export async function listEntries(): Promise<PluginEntry[]> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM entries
    ORDER BY
      CASE status
        WHEN 'closed_security' THEN 0
        WHEN 'closed' THEN 1
        ELSE 2
      END,
      name ASC
  `;
  return rows.map((row) => mapEntry(row as Record<string, unknown>));
}

export async function getEntryBySlug(slug: string): Promise<PluginEntry | null> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`SELECT * FROM entries WHERE slug = ${slug} LIMIT 1`;
  if (!rows[0]) return null;
  return mapEntry(rows[0] as Record<string, unknown>);
}

export async function listRelatedEntries(
  category: string,
  slug: string,
  limit = 6,
): Promise<PluginEntry[]> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM entries
    WHERE category = ${category} AND slug <> ${slug}
    ORDER BY name ASC
    LIMIT ${limit}
  `;
  return rows.map((row) => mapEntry(row as Record<string, unknown>));
}

export async function searchEntries(query: string): Promise<PluginEntry[]> {
  await ensureDatabaseReady();
  const sql = getSql();
  const needle = `%${query.trim()}%`;
  const rows = await sql`
    SELECT * FROM entries
    WHERE
      name ILIKE ${needle}
      OR slug ILIKE ${needle}
      OR COALESCE(summary, '') ILIKE ${needle}
      OR category ILIKE ${needle}
    ORDER BY name ASC
  `;
  return rows.map((row) => mapEntry(row as Record<string, unknown>));
}

export async function logZeroResultSearch(query: string): Promise<void> {
  const trimmed = query.trim();
  if (!trimmed) return;
  await ensureDatabaseReady();
  const sql = getSql();
  await sql`INSERT INTO zero_result_searches (query) VALUES (${trimmed.slice(0, 200)})`;
}

export async function getActiveSponsor(): Promise<SponsorWeek | null> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`
    SELECT * FROM sponsor_weeks
    WHERE active = true
    ORDER BY week_start DESC NULLS LAST, id DESC
    LIMIT 1
  `;
  if (!rows[0]) return null;
  return mapSponsor(rows[0] as Record<string, unknown>);
}

export async function getSponsorBySlug(slug: string): Promise<SponsorWeek | null> {
  await ensureDatabaseReady();
  const sql = getSql();
  const rows = await sql`SELECT * FROM sponsor_weeks WHERE slug = ${slug} LIMIT 1`;
  if (!rows[0]) return null;
  return mapSponsor(rows[0] as Record<string, unknown>);
}

export async function getPublicStats(): Promise<{
  trackedPlugins: number;
  pageviews30d: number;
  subscribers: number;
}> {
  await ensureDatabaseReady();
  const sql = getSql();
  const [plugins, views, signups] = await Promise.all([
    sql`SELECT COUNT(*)::int AS count FROM entries`,
    sql`SELECT COUNT(*)::int AS count FROM pageviews WHERE created_at >= NOW() - INTERVAL '30 days'`,
    sql`SELECT COUNT(*)::int AS count FROM signups`,
  ]);
  return {
    trackedPlugins: Number(plugins[0]?.count ?? 0),
    pageviews30d: Number(views[0]?.count ?? 0),
    subscribers: Number(signups[0]?.count ?? 0),
  };
}
