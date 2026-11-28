import type { Metadata } from "next";
import { Cinzel, Literata } from "next/font/google";
import "./globals.css";
import { GAME_TITLE } from "@/content/constants";

const display = Cinzel({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const body = Literata({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: GAME_TITLE,
  description:
    "Heroes of Honor — a free browser hero collector. Summon glamorous champions, build a five-hero party, and battle through campaign stages with full auto and tap-to-skill combat.",
  icons: {
    icon: "/brand/heroes-of-honor-icon.jpg",
  },
  openGraph: {
    title: GAME_TITLE,
    description:
      "Free browser hero collector. Summon, form a party of five, and fight with full auto + tap-to-skill.",
    images: ["/brand/heroes-of-honor-glamour-banner.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full`}>
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
