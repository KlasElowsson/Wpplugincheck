import { ensureDatabaseReady, getSql, logError } from "@/lib/db";
import { sendSponsorInquiryEmailSafe } from "@/lib/email";
import { isValidEmailFormat, normalizeEmail } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, string | undefined>;
    const name = (body.name ?? "").trim();
    const email = normalizeEmail(body.email ?? "");
    const company = (body.company ?? "").trim();
    const website = (body.website ?? "").trim();
    const message = (body.message ?? "").trim();

    if (!name || !isValidEmailFormat(email) || !message) {
      return Response.json(
        { error: "Name, a valid email, and a message are required." },
        { status: 400 },
      );
    }

    await ensureDatabaseReady();
    const sql = getSql();
    await sql`
      INSERT INTO sponsor_inquiries (name, email, company, website, message)
      VALUES (${name}, ${email}, ${company || null}, ${website || null}, ${message})
    `;

    await sendSponsorInquiryEmailSafe(
      { name, email, company, website, message },
      "/api/sponsor-inquiry",
    );

    return Response.json({ ok: true });
  } catch (error) {
    await logError("/api/sponsor-inquiry", error);
    return Response.json({ error: "Could not save inquiry." }, { status: 500 });
  }
}
