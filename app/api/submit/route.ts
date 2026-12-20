import { ensureDatabaseReady, getSql, logError } from "@/lib/db";
import { isValidEmailFormat, normalizeEmail, slugify } from "@/lib/validate";

export const dynamic = "force-dynamic";

const STATUSES = new Set(["closed_security", "closed", "stale"]);

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, string | undefined>;
    const pluginName = (body.plugin_name ?? "").trim();
    const pluginSlug = slugify(body.plugin_slug || pluginName);
    const statusType = (body.status_type ?? "").trim();
    const reason = (body.reason ?? "").trim();
    const email = body.submitter_email ? normalizeEmail(body.submitter_email) : "";

    if (!pluginName || !pluginSlug || !STATUSES.has(statusType) || !reason) {
      return Response.json(
        { error: "Plugin name, slug, status, and reason are required." },
        { status: 400 },
      );
    }
    if (email && !isValidEmailFormat(email)) {
      return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    await ensureDatabaseReady();
    const sql = getSql();
    await sql`
      INSERT INTO submissions (
        plugin_slug, plugin_name, category, status_type, reason,
        replacement_slug, replacement_name, replacement_note, submitter_email, state
      )
      VALUES (
        ${pluginSlug},
        ${pluginName},
        ${body.category?.trim() || null},
        ${statusType},
        ${reason},
        ${body.replacement_slug ? slugify(body.replacement_slug) : null},
        ${body.replacement_name?.trim() || null},
        ${body.replacement_note?.trim() || null},
        ${email || null},
        'pending'
      )
    `;

    return Response.json({ ok: true });
  } catch (error) {
    await logError("/api/submit", error);
    return Response.json({ error: "Could not save submission." }, { status: 500 });
  }
}
