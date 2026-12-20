import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { formatInstallsShort } from "@/lib/format";
import type { PluginEntry } from "@/lib/types";

export function PluginCard({ plugin }: { plugin: PluginEntry }) {
  const top = plugin.replacements[0];

  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold leading-snug text-stone-900">
            <Link href={`/plugin/${plugin.slug}`} className="hover:text-teal-800">
              {plugin.name}
            </Link>
          </h2>
          <p className="mt-1 text-xs text-stone-500">
            {plugin.slug} · {plugin.category}
          </p>
        </div>
        <StatusBadge status={plugin.status} />
      </div>
      <p className="mt-3 text-sm leading-6 text-stone-600">{plugin.summary}</p>
      {top ? (
        <div className="mt-4 rounded-xl bg-teal-50 px-3 py-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-teal-800">
            Top vetted replacement
          </p>
          <p className="mt-1 text-sm font-medium text-stone-900">{top.name}</p>
          <p className="text-xs text-stone-600">
            {formatInstallsShort(top.active_installs)}
            {top.rating != null ? ` · ${top.rating.toFixed(1)}★` : ""}
            {top.tested_up_to ? ` · tested up to WP ${top.tested_up_to}` : ""}
          </p>
        </div>
      ) : null}
      <div className="mt-3">
        <Link
          href={`/plugin/${plugin.slug}`}
          className="text-sm font-semibold text-teal-800 hover:underline"
        >
          View replacements →
        </Link>
      </div>
    </article>
  );
}
