import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-6 text-sm text-stone-600 sm:flex-row sm:items-center sm:justify-between">
        <p>WP Plugin Check — verified WordPress.org closures and replacements.</p>
        <div className="flex gap-4 font-medium">
          <Link href="/submit" className="hover:text-teal-800">
            Flag a plugin
          </Link>
          <Link href="/sponsor" className="hover:text-teal-800">
            Sponsor
          </Link>
        </div>
      </div>
    </footer>
  );
}
