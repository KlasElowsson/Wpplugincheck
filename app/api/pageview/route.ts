import { ensureDatabaseReady, getSql, logError } from "@/lib/db";
import { isBotUserAgent } from "@/lib/bots";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const userAgent = request.headers.get("user-agent");
    if (isBotUserAgent(userAgent)) {
      return Response.json({ ok: true, ignored: true });
    }

    const body = (await request.json()) as { path?: string; referrer?: string | null };
    const path = (body.path ?? "").trim();
    if (!path || path.startsWith("/api/")) {
      return Response.json({ ok: true, ignored: true });
    }

    await ensureDatabaseReady();
    const sql = getSql();
    await sql`
      INSERT INTO pageviews (path, referrer, user_agent)
      VALUES (${path.slice(0, 500)}, ${body.referrer ?? null}, ${userAgent})
    `;
    return Response.json({ ok: true });
  } catch (error) {
    await logError("/api/pageview", error);
    return Response.json({ ok: false }, { status: 500 });
  }
}
