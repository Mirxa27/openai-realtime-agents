import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@/styles/globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Newomen - Your AI Companion for Personal Growth",
  description: "An emotionally intelligent companion designed to support women's personal growth journeys through culturally-sensitive conversations and transformative guidance.",
  keywords: "personal growth, AI companion, mental wellness, narrative identity, transformation",
  authors: [{ name: "Katrina Zhuk" }],
  creator: "Newomen Platform",
  openGraph: {
    title: "Newomen - Your AI Companion for Personal Growth",
    description: "Transform your personal narrative with Newomen's AI-powered guidance",
    type: "website",
    locale: "en_US",
    siteName: "Newomen",
  },
  twitter: {
    card: "summary_large_image",
    title: "Newomen - Your AI Companion for Personal Growth",
    description: "Transform your personal narrative with Newomen's AI-powered guidance",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} antialiased bg-black text-white min-h-screen`}>
        <div className="liquid-bg" />
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
        {children}
      </body>
    </html>
  );
}
