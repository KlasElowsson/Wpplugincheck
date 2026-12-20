import type { Metadata } from "next";
import { SponsorInquiryForm } from "@/components/sponsor-inquiry-form";
import { logError } from "@/lib/db";
import { getPublicStats } from "@/lib/plugins";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sponsor",
  description:
    "Sponsor WP Plugin Check with a weekly site bar and newsletter slot reaching WordPress site owners.",
};

export default async function SponsorPage() {
  let stats = { trackedPlugins: 0, pageviews30d: 0, subscribers: 0 };
  try {
    stats = await getPublicStats();
  } catch (error) {
    await logError("/sponsor", error);
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6">
      <h1 className="text-3xl font-semibold tracking-tight">Sponsor WP Plugin Check</h1>
      <p className="mt-2 text-sm leading-6 text-stone-600">
        Reach WordPress site owners who are actively replacing closed, insecure,
        or abandoned plugins.
      </p>

      <section className="mt-5 grid gap-3 sm:grid-cols-3">
        <Stat label="Tracked plugins" value={stats.trackedPlugins} />
        <Stat label="Pageviews, 30 days" value={stats.pageviews30d} />
        <Stat label="Newsletter subscribers" value={stats.subscribers} />
      </section>

      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
        <h2 className="text-xl font-semibold">Weekly sponsor offer</h2>
        <p className="mt-2 text-sm leading-6 text-stone-600">
          One sponsor per week gets a closable site-wide bar plus a “Sponsored by”
          line in the Tuesday newsletter. Starts at $75/week. No checkout on this
          site — send an inquiry and we will confirm availability.
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-stone-700">
          <li>Dismissible top bar on every page</li>
          <li>Tracked outbound clicks through /go/your-slug</li>
          <li>Newsletter mention with a link back to your offer</li>
        </ul>
      </section>

      <div className="mt-6">
        <SponsorInquiryForm />
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-4">
      <p className="text-2xl font-semibold text-stone-900">{value.toLocaleString("en-US")}</p>
      <p className="mt-1 text-sm text-stone-500">{label}</p>
    </div>
  );
}
