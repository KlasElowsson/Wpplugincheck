import { formatDate, formatInstalls } from "@/lib/format";
import type { Replacement } from "@/lib/types";

export function ReplacementCard({ replacement }: { replacement: Replacement }) {
  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-stone-900">{replacement.name}</h3>
          <p className="text-xs text-stone-500">{replacement.slug}</p>
        </div>
        {replacement.rating != null ? (
          <p className="text-sm font-semibold text-teal-800">
            {replacement.rating.toFixed(1)}★
            {replacement.num_ratings != null
              ? ` · ${replacement.num_ratings.toLocaleString("en-US")} ratings`
              : ""}
          </p>
        ) : null}
      </div>
      <p className="mt-3 text-sm leading-6 text-stone-700">{replacement.note}</p>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-stone-600 sm:grid-cols-3">
        <div>
          <dt className="font-semibold text-stone-500">Active installs</dt>
          <dd>{formatInstalls(replacement.active_installs)}</dd>
        </div>
        <div>
          <dt className="font-semibold text-stone-500">Last updated</dt>
          <dd>{formatDate(replacement.last_updated)}</dd>
        </div>
        <div>
          <dt className="font-semibold text-stone-500">Tested up to</dt>
          <dd>{replacement.tested_up_to ? `WordPress ${replacement.tested_up_to}` : "Unknown"}</dd>
        </div>
      </dl>
      <a
        href={replacement.wp_org_url}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex text-sm font-semibold text-teal-800 hover:underline"
      >
        View on WordPress.org →
      </a>
    </article>
  );
}
