import { logError } from "@/lib/db";
import { logZeroResultSearch, searchEntries } from "@/lib/plugins";

export const dynamic = "force-dynamic";

async function handleSearch(query: string, logOnly: boolean) {
  const trimmed = query.trim();
  if (!trimmed) {
    return Response.json({ results: [], count: 0 });
  }

  const results = logOnly ? [] : await searchEntries(trimmed);
  const matches = logOnly ? await searchEntries(trimmed) : results;

  if (matches.length === 0) {
    await logZeroResultSearch(trimmed);
  }

  return Response.json({
    results: logOnly ? [] : matches,
    count: matches.length,
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  try {
    return await handleSearch(query, false);
  } catch (error) {
    await logError("/api/search", error);
    return Response.json({ error: "Search failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { query?: string; logOnly?: boolean };
    return await handleSearch(body.query ?? "", Boolean(body.logOnly));
  } catch (error) {
    await logError("/api/search", error);
    return Response.json({ error: "Search failed" }, { status: 500 });
  }
}
