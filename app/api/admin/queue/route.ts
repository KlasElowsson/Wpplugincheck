import { isAdminAuthorized, unauthorizedResponse } from "@/lib/auth";
import { ensureDatabaseReady, getSql, logError } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();
  try {
    await ensureDatabaseReady();
    const sql = getSql();
    const rows = await sql`
      SELECT * FROM submissions
      WHERE state = 'pending'
      ORDER BY created_at ASC
    `;
    return Response.json({ submissions: rows });
  } catch (error) {
    await logError("/api/admin/queue", error);
    return Response.json({ error: "Could not load queue" }, { status: 500 });
  }
}
