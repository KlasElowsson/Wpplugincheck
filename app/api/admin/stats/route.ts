import { isAdminAuthorized, unauthorizedResponse } from "@/lib/auth";
import { ensureDatabaseReady, getSql, logError } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return unauthorizedResponse();
  try {
    await ensureDatabaseReady();
    const sql = getSql();
    const [
      entriesTotal,
      byStatus,
      pending,
      signups,
      views7,
      views30,
      viewsTotal,
      zero,
      sponsorWeeks,
      sponsorClicks,
      inquiries,
      errors,
    ] = await Promise.all([
      sql`SELECT COUNT(*)::int AS count FROM entries`,
      sql`SELECT status, COUNT(*)::int AS count FROM entries GROUP BY status`,
      sql`SELECT COUNT(*)::int AS count FROM submissions WHERE state = 'pending'`,
      sql`SELECT COUNT(*)::int AS count FROM signups`,
      sql`SELECT COUNT(*)::int AS count FROM pageviews WHERE created_at >= NOW() - INTERVAL '7 days'`,
      sql`SELECT COUNT(*)::int AS count FROM pageviews WHERE created_at >= NOW() - INTERVAL '30 days'`,
      sql`SELECT COUNT(*)::int AS count FROM pageviews`,
      sql`SELECT COUNT(*)::int AS count FROM zero_result_searches`,
      sql`SELECT COUNT(*)::int AS count FROM sponsor_weeks`,
      sql`SELECT COUNT(*)::int AS count FROM sponsor_clicks`,
      sql`SELECT COUNT(*)::int AS count FROM sponsor_inquiries`,
      sql`SELECT id, route, message, created_at FROM errors ORDER BY created_at DESC LIMIT 20`,
    ]);

    const statusCounts = Object.fromEntries(
      byStatus.map((row) => [String(row.status), Number(row.count)]),
    );

    return Response.json({
      entries: {
        total: Number(entriesTotal[0]?.count ?? 0),
        byStatus: statusCounts,
      },
      pendingSubmissions: Number(pending[0]?.count ?? 0),
      signups: Number(signups[0]?.count ?? 0),
      pageviews: {
        last7Days: Number(views7[0]?.count ?? 0),
        last30Days: Number(views30[0]?.count ?? 0),
        total: Number(viewsTotal[0]?.count ?? 0),
      },
      zeroResultSearches: Number(zero[0]?.count ?? 0),
      sponsorWeeks: Number(sponsorWeeks[0]?.count ?? 0),
      sponsorClicks: Number(sponsorClicks[0]?.count ?? 0),
      sponsorInquiries: Number(inquiries[0]?.count ?? 0),
      recentErrors: errors,
    });
  } catch (error) {
    await logError("/api/admin/stats", error);
    return Response.json({ error: "Could not load stats" }, { status: 500 });
  }
}
