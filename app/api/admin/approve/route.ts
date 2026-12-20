import { isAdminAuthorized, unauthorizedResponse } from "@/lib/auth";
import { ensureDatabaseReady, getSql, logError } from "@/lib/db";
import type { Replacement } from "@/lib/types";
import { slugify } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();

  try {
    const body = (await request.json()) as { id?: number; action?: string };
    const id = Number(body.id);
    const action = body.action;
    if (!id || (action !== "approve" && action !== "reject")) {
      return Response.json(
        { error: "id and action ('approve' | 'reject') are required" },
        { status: 400 },
      );
    }

    await ensureDatabaseReady();
    const sql = getSql();
    const rows = await sql`SELECT * FROM submissions WHERE id = ${id} LIMIT 1`;
    const submission = rows[0] as Record<string, unknown> | undefined;
    if (!submission) {
      return Response.json({ error: "Submission not found" }, { status: 404 });
    }

    if (action === "reject") {
      await sql`
        UPDATE submissions
        SET state = 'rejected', reviewed_at = NOW()
        WHERE id = ${id}
      `;
      return Response.json({ ok: true, state: "rejected" });
    }

    const slug = String(submission.plugin_slug);
    const existingRows = await sql`SELECT * FROM entries WHERE slug = ${slug} LIMIT 1`;
    const existing = existingRows[0] as Record<string, unknown> | undefined;
    const incomingReplacement = buildReplacement(submission);
    const currentReplacements = parseReplacements(existing?.replacements);
    const replacements = mergeReplacements(currentReplacements, incomingReplacement);

    await sql`
      INSERT INTO entries (
        slug, name, category, status, status_reason, wp_org_url, summary, replacements, updated_at
      )
      VALUES (
        ${slug},
        ${String(submission.plugin_name)},
        ${String(submission.category || existing?.category || "Utilities")},
        ${String(submission.status_type)},
        ${submission.reason ? String(submission.reason) : null},
        ${`https://wordpress.org/plugins/${slug}/`},
        ${submission.reason ? String(submission.reason) : String(submission.plugin_name)},
        ${JSON.stringify(replacements)}::jsonb,
        NOW()
      )
      ON CONFLICT (slug) DO UPDATE SET
        name = EXCLUDED.name,
        category = EXCLUDED.category,
        status = EXCLUDED.status,
        status_reason = EXCLUDED.status_reason,
        summary = COALESCE(entries.summary, EXCLUDED.summary),
        replacements = EXCLUDED.replacements,
        updated_at = NOW()
    `;

    await sql`
      UPDATE submissions
      SET state = 'approved', reviewed_at = NOW()
      WHERE id = ${id}
    `;

    return Response.json({ ok: true, state: "approved", slug });
  } catch (error) {
    await logError("/api/admin/approve", error);
    return Response.json({ error: "Could not review submission" }, { status: 500 });
  }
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

function buildReplacement(submission: Record<string, unknown>): Replacement | null {
  const slug = submission.replacement_slug
    ? slugify(String(submission.replacement_slug))
    : submission.replacement_name
      ? slugify(String(submission.replacement_name))
      : "";
  if (!slug) return null;
  return {
    slug,
    name: String(submission.replacement_name || slug),
    active_installs: null,
    last_updated: null,
    tested_up_to: null,
    rating: null,
    num_ratings: null,
    wp_org_url: `https://wordpress.org/plugins/${slug}/`,
    note: String(submission.replacement_note || "Suggested by a site owner and approved after review."),
  };
}

function mergeReplacements(
  current: Replacement[],
  incoming: Replacement | null,
): Replacement[] {
  if (!incoming) return current;
  if (current.some((item) => item.slug === incoming.slug)) return current;
  return [incoming, ...current];
}
