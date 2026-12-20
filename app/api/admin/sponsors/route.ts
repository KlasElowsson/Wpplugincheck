import { isAdminAuthorized, unauthorizedResponse } from "@/lib/auth";
import { ensureDatabaseReady, getSql, logError, mapSponsor } from "@/lib/db";
import { isSafeHttpUrl, slugify } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();
  try {
    await ensureDatabaseReady();
    const sql = getSql();
    const rows = await sql`
      SELECT * FROM sponsor_weeks
      ORDER BY week_start DESC NULLS LAST, id DESC
    `;
    return Response.json({
      sponsors: rows.map((row) => mapSponsor(row as Record<string, unknown>)),
    });
  } catch (error) {
    await logError("/api/admin/sponsors", error);
    return Response.json({ error: "Could not load sponsors" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const sponsorName = String(body.sponsor_name ?? "").trim();
    const slug = slugify(String(body.slug || sponsorName));
    const headline = String(body.headline ?? "").trim();
    const ctaText = String(body.cta_text ?? "Learn more").trim();
    const targetUrl = String(body.target_url ?? "").trim();
    const weekStart = body.week_start ? String(body.week_start) : null;
    const active = Boolean(body.active);
    const priceUsd = Number(body.price_usd ?? 75);

    if (!sponsorName || !slug || !headline || !isSafeHttpUrl(targetUrl)) {
      return Response.json(
        { error: "sponsor_name, slug, headline, and a valid target_url are required" },
        { status: 400 },
      );
    }

    await ensureDatabaseReady();
    const sql = getSql();

    if (active) {
      await sql`UPDATE sponsor_weeks SET active = false WHERE active = true`;
    }

    const rows = await sql`
      INSERT INTO sponsor_weeks (
        week_start, sponsor_name, slug, headline, cta_text, target_url, active, price_usd
      )
      VALUES (
        ${weekStart},
        ${sponsorName},
        ${slug},
        ${headline},
        ${ctaText},
        ${targetUrl},
        ${active},
        ${Number.isFinite(priceUsd) ? priceUsd : 75}
      )
      ON CONFLICT (slug) DO UPDATE SET
        week_start = EXCLUDED.week_start,
        sponsor_name = EXCLUDED.sponsor_name,
        headline = EXCLUDED.headline,
        cta_text = EXCLUDED.cta_text,
        target_url = EXCLUDED.target_url,
        active = EXCLUDED.active,
        price_usd = EXCLUDED.price_usd
      RETURNING *
    `;

    return Response.json({
      sponsor: mapSponsor(rows[0] as Record<string, unknown>),
    });
  } catch (error) {
    await logError("/api/admin/sponsors", error);
    return Response.json({ error: "Could not save sponsor" }, { status: 500 });
  }
}
