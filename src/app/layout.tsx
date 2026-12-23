import type { Metadata, Viewport } from "next";
import { Geist, Bodoni_Moda } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BRAND } from "@/lib/catalog";

const sans = Geist({
  variable: "--font-sans-ui",
  subsets: ["latin"],
});

const display = Bodoni_Moda({
  variable: "--font-display-serif",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: BRAND,
  description: "Ready-to-wear, outerwear, shoes and jewelry, made slowly and worn for years.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
