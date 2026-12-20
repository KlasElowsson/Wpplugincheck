import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Newsreader, Source_Sans_3 } from "next/font/google";
import { PageviewTracker } from "@/components/pageview-tracker";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SponsorBar } from "@/components/sponsor-bar";
import { logError } from "@/lib/db";
import { getActiveSponsor } from "@/lib/plugins";
import { getSiteUrl, SITE_NAME, SITE_TAGLINE } from "@/lib/site";
import type { SponsorWeek } from "@/lib/types";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

const sourceSans = Source_Sans_3({
  variable: "--font-source-sans",
  subsets: ["latin"],
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_NAME} — WordPress Plugin Health Directory`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_TAGLINE,
  openGraph: {
    title: SITE_NAME,
    description: SITE_TAGLINE,
    type: "website",
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_TAGLINE,
  },
};

async function loadSponsor(): Promise<SponsorWeek | null> {
  try {
    return await getActiveSponsor();
  } catch (error) {
    await logError("layout/sponsor", error);
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const sponsor = await loadSponsor();

  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${sourceSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <SponsorBar sponsor={sponsor} />
        <SiteHeader />
        <PageviewTracker />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
