import { ensureDatabaseReady, getSql, logError } from "@/lib/db";
import { getSponsorBySlug } from "@/lib/plugins";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ sponsor: string }> },
) {
  const { sponsor } = await params;
  try {
    const week = await getSponsorBySlug(sponsor);
    if (!week) {
      return Response.redirect(new URL("/sponsor", request.url), 302);
    }

    await ensureDatabaseReady();
    const sql = getSql();
    await sql`
      INSERT INTO sponsor_clicks (sponsor_slug, referrer)
      VALUES (${week.slug}, ${request.headers.get("referer")})
    `;

    return Response.redirect(week.target_url, 302);
  } catch (error) {
    await logError(`/go/${sponsor}`, error);
    return Response.redirect(new URL("/sponsor", request.url), 302);
  }
}
