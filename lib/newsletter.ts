import { getSiteUrl, SITE_NAME } from "@/lib/site";
import { statusLabel } from "@/lib/format";
import type { PluginEntry, SponsorWeek } from "@/lib/types";

export type NewsletterPick = {
  name: string;
  slug: string;
  status: string;
  replacementName: string;
};

export type WeeklyNewsletterInput = {
  picks: NewsletterPick[];
  sponsor?: Pick<SponsorWeek, "sponsor_name" | "headline" | "slug"> | null;
  siteUrl?: string;
  weekOf?: string;
};

export function picksFromEntries(entries: PluginEntry[]): NewsletterPick[] {
  return entries.slice(0, 5).map((entry) => ({
    name: entry.name,
    slug: entry.slug,
    status: entry.status,
    replacementName: entry.replacements[0]?.name ?? "See vetted replacements",
  }));
}

export function buildWeeklyNewsletter(input: WeeklyNewsletterInput): {
  subject: string;
  html: string;
  text: string;
} {
  const siteUrl = (input.siteUrl ?? getSiteUrl()).replace(/\/$/, "");
  const weekOf =
    input.weekOf ??
    new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  const picks = input.picks.slice(0, 5);
  const sponsorLine = input.sponsor
    ? `Sponsored by ${input.sponsor.sponsor_name}: ${input.sponsor.headline}`
    : "Sponsored by: this week's slot is open — reach WordPress site owners.";
  const sponsorUrl = input.sponsor
    ? `${siteUrl}/go/${input.sponsor.slug}`
    : `${siteUrl}/sponsor`;

  const subject = `${SITE_NAME}: 5 plugin alerts for the week of ${weekOf}`;

  const htmlPicks = picks
    .map((pick, index) => {
      const href = `${siteUrl}/plugin/${pick.slug}`;
      return `<li style="margin:0 0 10px 0;"><a href="${href}" style="color:#0f766e;text-decoration:none;font-weight:600;">${index + 1}. ${escapeHtml(pick.name)}</a> — ${escapeHtml(statusLabel(pick.status))}. Replace with ${escapeHtml(pick.replacementName)}.</li>`;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#f6f4ef;color:#1c1917;font-family:Georgia,serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f6f4ef;padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #e7e5e4;border-radius:12px;padding:28px;">
            <tr>
              <td>
                <p style="margin:0 0 8px 0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#0f766e;font-family:Arial,sans-serif;">${SITE_NAME}</p>
                <h1 style="margin:0 0 12px 0;font-size:26px;line-height:1.25;">Weekly WP Plugin Alert</h1>
                <p style="margin:0 0 20px 0;font-size:16px;line-height:1.5;font-family:Arial,sans-serif;color:#44403c;">Newly closed and stale plugins, plus safe replacements, for the week of ${escapeHtml(weekOf)}.</p>
                <ol style="margin:0 0 24px 18px;padding:0;font-family:Arial,sans-serif;font-size:15px;line-height:1.5;">
                  ${htmlPicks}
                </ol>
                <p style="margin:0 0 8px 0;font-family:Arial,sans-serif;font-size:14px;"><a href="${sponsorUrl}" style="color:#0f766e;">${escapeHtml(sponsorLine)}</a></p>
                <p style="margin:16px 0 0 0;font-family:Arial,sans-serif;font-size:13px;color:#78716c;">Browse the full directory at <a href="${siteUrl}" style="color:#0f766e;">${siteUrl}</a>.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `${SITE_NAME} — Weekly WP Plugin Alert`,
    `Week of ${weekOf}`,
    "",
    ...picks.map(
      (pick, index) =>
        `${index + 1}. ${pick.name} — ${statusLabel(pick.status)}. Replace with ${pick.replacementName}. ${siteUrl}/plugin/${pick.slug}`,
    ),
    "",
    sponsorLine,
    sponsorUrl,
    "",
    `Full directory: ${siteUrl}`,
  ].join("\n");

  return { subject, html, text };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
