import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import { Navbar } from "@/components/Navbar/Navbar";
import { PasswordGate } from "@/components/PasswordGate/PasswordGate";
import { Analytics } from "@vercel/analytics/react";
import { BRAND } from "@/lib/brand";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: `${BRAND.appName} | ${BRAND.shortOrganization}`,
  description: BRAND.tagline,
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      "max-snippet": 0,
    },
  },
  openGraph: {
    title: `${BRAND.appName} | ${BRAND.shortOrganization}`,
    description: BRAND.tagline,
    type: "website",
    locale: "es_ES",
    images: [
      {
        url: "/og-image.jpeg",
        width: 1200,
        height: 630,
        alt: BRAND.appName,
      },
    ],
  },
};

export const viewport: import("next").Viewport = {
  themeColor: "#0f111a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" data-scroll-behavior="smooth">
      <body>
        <div className="grid-overlay" />
        <PasswordGate>
          <Navbar />
          <main className="main-container">
            {children}
          </main>
        </PasswordGate>
        <Analytics />
      </body>
    </html>
  );
}
