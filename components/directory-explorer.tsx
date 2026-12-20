"use client";

import { useEffect, useMemo, useState } from "react";
import { PluginCard } from "@/components/plugin-card";
import { pluginMatchesQuery } from "@/lib/search";
import { CATEGORIES, STATUS_FILTERS, type PluginEntry } from "@/lib/types";

export function DirectoryExplorer({ plugins }: { plugins: PluginEntry[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("all");

  const filtered = useMemo(() => {
    return plugins.filter((plugin) => {
      if (category !== "All" && plugin.category !== category) return false;
      if (status !== "all" && plugin.status !== status) return false;
      return pluginMatchesQuery(plugin, query);
    });
  }, [plugins, query, category, status]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed || filtered.length > 0) return;
    const handle = window.setTimeout(() => {
      void fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, logOnly: true }),
      });
    }, 450);
    return () => window.clearTimeout(handle);
  }, [query, filtered.length]);

  return (
    <div>
      <label className="sr-only" htmlFor="plugin-search">
        Search plugins
      </label>
      <input
        id="plugin-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search plugin name, slug, or summary"
        className="min-h-12 w-full rounded-2xl border border-stone-300 bg-white px-4 text-base outline-none ring-teal-700 focus:ring-2"
      />

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {["All", ...CATEGORIES].map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ring-1 ${
              category === item
                ? "bg-teal-800 text-white ring-teal-800"
                : "bg-white text-stone-700 ring-stone-200"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
        {STATUS_FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setStatus(item.value)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ring-1 ${
              status === item.value
                ? "bg-stone-900 text-white ring-stone-900"
                : "bg-white text-stone-700 ring-stone-200"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-stone-500">
        {filtered.length} plugin{filtered.length === 1 ? "" : "s"}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-sm text-stone-600">
          No matching plugins. Try another name, or{" "}
          <a href="/submit" className="font-semibold text-teal-800 underline">
            submit a closed or stale plugin
          </a>
          .
        </div>
      ) : (
        <div className="mt-3 grid gap-3">
          {filtered.map((plugin) => (
            <PluginCard key={plugin.slug} plugin={plugin} />
          ))}
        </div>
      )}
    </div>
  );
}
