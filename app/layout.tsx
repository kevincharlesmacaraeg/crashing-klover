import type { Metadata, Viewport } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const TITLE = "CRASHING KLOVER — Emotional Volatility Index";
const DESCRIPTION =
  "Live prediction market forecasting the probability that each member of Catching Klover crashes out today. Not financial advice. Not emotional advice.";

export const metadata: Metadata = {
  metadataBase: new URL("https://crashing-klover.vercel.app"),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: "Crashing Klover",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Crashing Klover",
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    siteName: "Crashing Klover",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full scanlines" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
