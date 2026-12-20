import type { Metadata } from "next";
import { SubmitForm } from "@/components/submit-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Submit a plugin",
  description:
    "Flag a closed or stale WordPress plugin, or suggest a maintained replacement for review.",
};

export default function SubmitPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6">
      <h1 className="text-3xl font-semibold tracking-tight">Flag a plugin</h1>
      <p className="mt-2 text-sm leading-6 text-stone-600">
        Tell us about a closed, security-closed, or stale WordPress plugin, or
        suggest a replacement. Submissions stay pending until they are reviewed.
      </p>
      <div className="mt-5">
        <SubmitForm />
      </div>
    </main>
  );
}
