import { ensureDatabaseReady, getSql, logError } from "@/lib/db";
import { addResendContact } from "@/lib/email";
import { isBlockedEmail, isValidEmailFormat, normalizeEmail } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; source?: string };
    const email = normalizeEmail(body.email ?? "");

    if (!isValidEmailFormat(email) || isBlockedEmail(email)) {
      return Response.json(
        { error: "Please use a real, non-disposable email address." },
        { status: 400 },
      );
    }

    await ensureDatabaseReady();
    const sql = getSql();
    const existing = await sql`SELECT id FROM signups WHERE email = ${email} LIMIT 1`;
    if (existing[0]) {
      return Response.json({ ok: true, alreadySubscribed: true });
    }

    const contactId = await addResendContact(email);
    await sql`
      INSERT INTO signups (email, resend_contact_id, source)
      VALUES (${email}, ${contactId}, ${body.source ?? "website"})
      ON CONFLICT (email) DO NOTHING
    `;

    return Response.json({ ok: true });
  } catch (error) {
    await logError("/api/subscribe", error);
    return Response.json({ error: "Could not subscribe right now." }, { status: 500 });
  }
}
