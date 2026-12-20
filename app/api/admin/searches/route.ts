import { isAdminAuthorized, unauthorizedResponse } from "@/lib/auth";
import { ensureDatabaseReady, getSql, logError } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();
  try {
    await ensureDatabaseReady();
    const sql = getSql();
    const [recent, top] = await Promise.all([
      sql`
        SELECT id, query, created_at
        FROM zero_result_searches
        ORDER BY created_at DESC
        LIMIT 50
      `,
      sql`
        SELECT query, COUNT(*)::int AS count
        FROM zero_result_searches
        GROUP BY query
        ORDER BY count DESC, query ASC
        LIMIT 50
      `,
    ]);
    return Response.json({ recent, top });
  } catch (error) {
    await logError("/api/admin/searches", error);
    return Response.json({ error: "Could not load searches" }, { status: 500 });
  }
}
