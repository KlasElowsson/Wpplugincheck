"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { SponsorWeek } from "@/lib/types";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener("wpplugincheck-sponsor-dismiss", onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener("wpplugincheck-sponsor-dismiss", onStoreChange);
  };
}

function dismissedSnapshot(storageKey: string) {
  try {
    return localStorage.getItem(storageKey) === "1";
  } catch {
    return false;
  }
}

export function SponsorBar({ sponsor }: { sponsor: SponsorWeek | null }) {
  const storageKey = sponsor
    ? `wpplugincheck-sponsor-dismissed-${sponsor.slug}`
    : "wpplugincheck-sponsor-dismissed-default";

  const dismissed = useSyncExternalStore(
    subscribe,
    () => dismissedSnapshot(storageKey),
    () => false,
  );

  if (dismissed) return null;

  function dismiss() {
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // Ignore storage failures.
    }
    window.dispatchEvent(new Event("wpplugincheck-sponsor-dismiss"));
  }

  return (
    <div className="border-b border-teal-900/10 bg-teal-950 text-teal-50">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2 text-sm">
        <p className="min-w-0 flex-1 truncate">
          {sponsor ? (
            <>
              <span className="font-semibold">Sponsored:</span> {sponsor.headline}{" "}
              <a
                href={`/go/${sponsor.slug}`}
                className="font-semibold underline decoration-teal-200/70 underline-offset-2"
              >
                {sponsor.cta_text}
              </a>
            </>
          ) : (
            <Link href="/sponsor" className="hover:underline">
              Sponsor WP Plugin Check — reach WordPress site owners
            </Link>
          )}
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="rounded-md px-2 py-1 text-xs font-semibold text-teal-100 hover:bg-white/10"
          aria-label="Close"
        >
          Close
        </button>
      </div>
    </div>
  );
}
