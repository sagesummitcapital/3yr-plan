import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Nav } from "@/components/ui";

export const metadata: Metadata = {
  title: "Christias Family Plan",
  description: "Personal finance tracker — actuals, assumptions, tax, and the 25-year proforma.",
  robots: { index: false, follow: false }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Spline+Sans:wght@400;500;600&family=Spline+Sans+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <StoreProvider>
          <Nav />
          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
          <footer className="mx-auto max-w-6xl px-6 pb-10 pt-4 text-[12px] leading-snug text-mist">
            Educational planning model — not financial, tax, or legal advice. All data stays in this
            browser; use Export on the Assumptions page for backups. Confirm tax items with your CPA.
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}
