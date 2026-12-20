import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="min-w-0">
          <p className="font-serif text-xl font-semibold tracking-tight text-stone-900">
            WP Plugin Check
          </p>
          <p className="truncate text-xs text-stone-500">
            Closed, stale, and replacement plugins
          </p>
        </Link>
        <nav className="flex items-center gap-3 text-sm font-semibold text-stone-700">
          <Link href="/submit" className="hover:text-teal-800">
            Submit
          </Link>
          <Link href="/sponsor" className="hover:text-teal-800">
            Sponsor
          </Link>
        </nav>
      </div>
    </header>
  );
}
