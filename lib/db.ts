import { neon } from "@neondatabase/serverless";
import { Pool } from "pg";
import seedPlugins from "@/data/seed-plugins.json";
import type { PluginEntry, Replacement, SeedPlugin, SponsorWeek } from "@/lib/types";

type SqlRow = Record<string, unknown>;
export type Sql = (
  strings: TemplateStringsArray,
  ...values: unknown[]
) => Promise<SqlRow[]>;

let sqlClient: Sql | null = null;
let readyPromise: Promise<void> | null = null;

export function getDatabaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL;
}

function isNeonUrl(url: string): boolean {
  return /neon\.tech|neon\.database|aws\.neon\.tech/i.test(url);
}

function isLocalUrl(url: string): boolean {
  return /localhost|127\.0\.0\.1/i.test(url);
}

function createPgSql(url: string): Sql {
  const pool = new Pool({
    connectionString: url,
    ssl: isLocalUrl(url) ? undefined : { rejectUnauthorized: false },
    max: 5,
  });

  return async (strings, ...values) => {
    let text = strings[0] ?? "";
    for (let index = 0; index < values.length; index += 1) {
      text += `$${index + 1}${strings[index + 1] ?? ""}`;
    }
    const result = await pool.query(text, values);
    return result.rows as SqlRow[];
  };
}

export function getSql(): Sql {
  const url = getDatabaseUrl();
  if (!url) {
    throw new Error("DATABASE_URL or POSTGRES_URL is not set");
  }
  if (!sqlClient) {
    if (isNeonUrl(url)) {
      const neonSql = neon(url);
      sqlClient = (async (strings, ...values) => {
        const rows = await neonSql(strings, ...values);
        return rows as SqlRow[];
      }) as Sql;
    } else {
      sqlClient = createPgSql(url);
    }
  }
  return sqlClient;
}

function parseReplacements(value: unknown): Replacement[] {
  if (Array.isArray(value)) return value as Replacement[];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      return Array.isArray(parsed) ? (parsed as Replacement[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function asIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") return value;
  return "";
}

function asDateOnly(value: unknown): string | null {
  if (value == null) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const text = String(value);
  return text ? text.slice(0, 10) : null;
}

export function mapEntry(row: Record<string, unknown>): PluginEntry {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    category: String(row.category),
    status: row.status as PluginEntry["status"],
    status_reason: row.status_reason == null ? null : String(row.status_reason),
    last_updated: asDateOnly(row.last_updated),
    active_installs: row.active_installs == null ? null : Number(row.active_installs),
    wp_org_url: row.wp_org_url == null ? null : String(row.wp_org_url),
    summary: row.summary == null ? null : String(row.summary),
    replacements: parseReplacements(row.replacements),
    created_at: asIso(row.created_at),
    updated_at: asIso(row.updated_at),
  };
}

export function mapSponsor(row: Record<string, unknown>): SponsorWeek {
  return {
    id: Number(row.id),
    week_start: asDateOnly(row.week_start) ?? "",
    sponsor_name: String(row.sponsor_name),
    slug: String(row.slug),
    headline: String(row.headline),
    cta_text: String(row.cta_text),
    target_url: String(row.target_url),
    active: Boolean(row.active),
    price_usd: Number(row.price_usd ?? 75),
    created_at: asIso(row.created_at),
  };
}

async function createTables(sql: Sql): Promise<void> {
  await sql`
    CREATE TABLE IF NOT EXISTS entries (
      id SERIAL PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL,
      status_reason TEXT,
      last_updated TEXT,
      active_installs INTEGER,
      wp_org_url TEXT,
      summary TEXT,
      replacements JSONB NOT NULL DEFAULT '[]'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS submissions (
      id SERIAL PRIMARY KEY,
      plugin_slug TEXT NOT NULL,
      plugin_name TEXT NOT NULL,
      category TEXT,
      status_type TEXT NOT NULL,
      reason TEXT,
      replacement_slug TEXT,
      replacement_name TEXT,
      replacement_note TEXT,
      submitter_email TEXT,
      state TEXT NOT NULL DEFAULT 'pending',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      reviewed_at TIMESTAMPTZ
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS signups (
      id SERIAL PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      resend_contact_id TEXT,
      source TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS zero_result_searches (
      id SERIAL PRIMARY KEY,
      query TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS pageviews (
      id SERIAL PRIMARY KEY,
      path TEXT NOT NULL,
      referrer TEXT,
      user_agent TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS sponsor_weeks (
      id SERIAL PRIMARY KEY,
      week_start DATE,
      sponsor_name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      headline TEXT NOT NULL,
      cta_text TEXT NOT NULL,
      target_url TEXT NOT NULL,
      active BOOLEAN NOT NULL DEFAULT false,
      price_usd INTEGER NOT NULL DEFAULT 75,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS sponsor_clicks (
      id SERIAL PRIMARY KEY,
      sponsor_slug TEXT NOT NULL,
      referrer TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS sponsor_inquiries (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT,
      website TEXT,
      message TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS errors (
      id SERIAL PRIMARY KEY,
      route TEXT,
      message TEXT NOT NULL,
      stack TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
}

async function seedEntries(sql: Sql): Promise<void> {
  const plugins = seedPlugins as SeedPlugin[];
  for (const plugin of plugins) {
    await sql`
      INSERT INTO entries (
        slug, name, category, status, status_reason, last_updated,
        active_installs, wp_org_url, summary, replacements
      )
      VALUES (
        ${plugin.slug},
        ${plugin.name},
        ${plugin.category},
        ${plugin.status},
        ${plugin.status_reason},
        ${plugin.last_updated},
        ${plugin.active_installs},
        ${plugin.wp_org_url},
        ${plugin.summary},
        ${JSON.stringify(plugin.replacements)}::jsonb
      )
      ON CONFLICT (slug) DO NOTHING
    `;
  }
}

async function initializeDatabase(): Promise<void> {
  const sql = getSql();
  await createTables(sql);
  await seedEntries(sql);
}

export async function ensureDatabaseReady(): Promise<void> {
  if (!readyPromise) {
    readyPromise = initializeDatabase().catch((error) => {
      readyPromise = null;
      throw error;
    });
  }
  await readyPromise;
}

export async function logError(
  route: string,
  error: unknown,
): Promise<void> {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack ?? null : null;
  try {
    if (!getDatabaseUrl()) return;
    const sql = getSql();
    await sql`
      INSERT INTO errors (route, message, stack)
      VALUES (${route}, ${message}, ${stack})
    `;
  } catch {
    console.error(`[${route}]`, message, stack);
  }
}
