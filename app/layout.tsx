import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Script from "next/script";
import type { ReactNode } from "react";
import SiteNav from "../components/SiteNav";
import { SignalWord } from "../components/SignalType";
import SignalDrift from "../components/SignalDrift";
import { author, origin } from "../lib/site";
import "../styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: author,
  applicationName: author,
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
    ],
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0a0b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <div className="frame">
          <header className="mast">
            <Link className="maker" href="/" aria-label="Home">
              <span className="maker-home">Home</span>
              <span className="maker-initials">CH</span>
            </Link>
            <SiteNav />
          </header>
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <footer className="colophon">
            <span className="inscription" lang="la">
              Ordo ab <SignalWord misread="ordo">chao</SignalWord>
            </span>
            <SiteNav footer />
          </footer>
        </div>
        <SignalDrift />
        {process.env.NEXT_PUBLIC_CF_BEACON_TOKEN && (
          <Script
            strategy="afterInteractive"
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({
              token: process.env.NEXT_PUBLIC_CF_BEACON_TOKEN,
            })}
          />
        )}
      </body>
    </html>
  );
}
