import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import SmoothScroll from "@/components/SmoothScroll";
import SiteChrome from "@/components/SiteChrome";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nanxi Dao — Designer",
  description:
    "Portfolio of Nanxi Dao — product & UX/UI designer. Swiss/editorial, quiet and precise.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        {/* the NOMI prototype is a Figma embed: open its connections early */}
        <link rel="preconnect" href="https://embed.figma.com" />
        <link rel="preconnect" href="https://www.figma.com" />
        <link rel="preconnect" href="https://static.figma.com" crossOrigin="" />
      </head>
      <body className="bg-paper font-sans text-ink antialiased">
        <LangProvider>
          <SmoothScroll>
            <SiteChrome />
            {children}
          </SmoothScroll>
        </LangProvider>
      </body>
    </html>
  );
}
