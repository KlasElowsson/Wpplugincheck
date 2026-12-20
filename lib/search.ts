import type { PluginEntry } from "@/lib/types";

export function pluginMatchesQuery(plugin: PluginEntry, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [plugin.name, plugin.slug, plugin.summary ?? "", plugin.category]
    .join(" ")
    .toLowerCase()
    .includes(needle);
}
