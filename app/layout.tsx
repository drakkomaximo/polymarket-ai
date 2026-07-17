import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteName = "SAMA Polymarket AI";
const siteDescription =
  "Explore live Polymarket prediction markets, get AI-assisted predictions and place simulated bets with a test wallet. Search trending markets on politics, crypto, sports and more.";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: `${siteName} — AI-Powered Prediction Markets`,
    template: `%s | ${siteName}`,
  },
  description: siteDescription,
  keywords: [
    "polymarket",
    "prediction markets",
    "AI predictions",
    "betting widget",
    "crypto",
    "forecasting",
  ],
  authors: [{ name: "Andres" }],
  openGraph: {
    type: "website",
    siteName,
    title: `${siteName} — AI-Powered Prediction Markets`,
    description: siteDescription,
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: `${siteName} — AI-Powered Prediction Markets`,
    description: siteDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const themeInitScript = `(function(){try{var t=localStorage.getItem("polymarket-widget:theme");document.documentElement.classList.toggle("dark",t!=="light");}catch(e){document.documentElement.classList.add("dark");}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
