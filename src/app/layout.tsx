import type { Metadata } from "next";
import "./globals.css";
import "./lib/envSetup";

export const metadata: Metadata = {
  title: "Newomen - AI Companion for Personal Growth",
  description: "An emotionally intelligent AI companion designed to support women's personal growth journeys through culturally-sensitive conversations and transformative guidance.",
  keywords: ["AI companion", "personal growth", "women empowerment", "mental wellness", "Arabic support"],
  authors: [{ name: "Katrina Zhuk" }],
  viewport: "width=device-width, initial-scale=1, maximum-scale=1",
  themeColor: "#6366f1",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Newomen" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body className={`antialiased bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
