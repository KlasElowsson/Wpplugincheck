export type PluginStatus = "closed_security" | "closed" | "stale";

export type Replacement = {
  slug: string;
  name: string;
  active_installs: number | null;
  last_updated: string | null;
  tested_up_to: string | null;
  rating: number | null;
  num_ratings: number | null;
  wp_org_url: string;
  note: string;
};

export type PluginEntry = {
  id: number;
  slug: string;
  name: string;
  category: string;
  status: PluginStatus;
  status_reason: string | null;
  last_updated: string | null;
  active_installs: number | null;
  wp_org_url: string | null;
  summary: string | null;
  replacements: Replacement[];
  created_at: string;
  updated_at: string;
};

export type SeedPlugin = {
  slug: string;
  name: string;
  category: string;
  status: PluginStatus;
  status_reason: string;
  last_updated: string | null;
  active_installs: number | null;
  wp_org_url: string;
  summary: string;
  replacements: Replacement[];
  closed_date?: string;
  closure_reason?: string;
};

export type SponsorWeek = {
  id: number;
  week_start: string;
  sponsor_name: string;
  slug: string;
  headline: string;
  cta_text: string;
  target_url: string;
  active: boolean;
  price_usd: number;
  created_at: string;
};

export type Submission = {
  id: number;
  plugin_slug: string;
  plugin_name: string;
  category: string | null;
  status_type: string;
  reason: string | null;
  replacement_slug: string | null;
  replacement_name: string | null;
  replacement_note: string | null;
  submitter_email: string | null;
  state: string;
  created_at: string;
  reviewed_at: string | null;
};

export const CATEGORIES = [
  "Security",
  "SEO",
  "WooCommerce",
  "Forms",
  "Speed",
  "Backups",
  "Page Builders & UI",
  "Utilities",
] as const;

export const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "closed_security", label: "Security Closure" },
  { value: "closed", label: "Closed" },
  { value: "stale", label: "Stale" },
] as const;
