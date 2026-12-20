import { Resend } from "resend";
import { logError } from "@/lib/db";

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

export async function addResendContact(email: string): Promise<string | null> {
  const resend = getResend();
  const audienceId = process.env.RESEND_AUDIENCE_ID;
  if (!resend || !audienceId) {
    throw new Error("Resend audience is not configured");
  }

  const created = await resend.contacts.create({
    email,
    unsubscribed: false,
    segments: [{ id: audienceId }],
  });

  if (!created.error && created.data?.id) {
    return created.data.id;
  }

  const fallback = await fetch(
    `https://api.resend.com/audiences/${audienceId}/contacts`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, unsubscribed: false }),
    },
  );

  if (!fallback.ok) {
    const body = await fallback.text();
    throw new Error(
      created.error?.message || body || "Failed to add subscriber to Resend audience",
    );
  }

  const payload = (await fallback.json()) as { id?: string };
  return payload.id ?? null;
}

export async function sendSponsorInquiryEmail(input: {
  name: string;
  email: string;
  company: string;
  website: string;
  message: string;
}): Promise<void> {
  const resend = getResend();
  const from = process.env.RESEND_FROM_EMAIL;
  const owner = process.env.OWNER_EMAIL;
  const bot = process.env.BOT_EMAIL;

  if (!resend || !from || !owner) {
    throw new Error("Resend email is not configured");
  }

  const recipients = [owner, bot].filter((value): value is string => Boolean(value));
  const html = `
    <h2>New WP Plugin Check sponsor inquiry</h2>
    <p><strong>Name:</strong> ${escapeHtml(input.name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(input.email)}</p>
    <p><strong>Company:</strong> ${escapeHtml(input.company || "—")}</p>
    <p><strong>Website:</strong> ${escapeHtml(input.website || "—")}</p>
    <p><strong>Message:</strong></p>
    <p>${escapeHtml(input.message || "—").replace(/\n/g, "<br />")}</p>
  `;

  const result = await resend.emails.send({
    from,
    to: recipients,
    replyTo: input.email,
    subject: `Sponsor inquiry from ${input.name}`,
    html,
    text: [
      "New WP Plugin Check sponsor inquiry",
      `Name: ${input.name}`,
      `Email: ${input.email}`,
      `Company: ${input.company || "—"}`,
      `Website: ${input.website || "—"}`,
      `Message: ${input.message || "—"}`,
    ].join("\n"),
  });

  if (result.error) {
    throw new Error(result.error.message);
  }
}

export async function sendSponsorInquiryEmailSafe(
  input: {
    name: string;
    email: string;
    company: string;
    website: string;
    message: string;
  },
  route: string,
): Promise<void> {
  try {
    await sendSponsorInquiryEmail(input);
  } catch (error) {
    await logError(route, error);
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
