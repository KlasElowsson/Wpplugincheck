import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 text-center">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-stone-600">
        That plugin or page is not in the directory.
      </p>
      <Link href="/" className="mt-4 inline-flex font-semibold text-teal-800 hover:underline">
        Back to the directory
      </Link>
    </main>
  );
}
