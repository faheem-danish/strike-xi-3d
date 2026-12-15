import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import CapabilityProvider from "@/components/providers/CapabilityProvider";
import MotionProvider from "@/components/providers/MotionProvider";
import Navbar from "@/components/layout/Navbar";
import ScrollProgressIndicator from "@/components/layout/ScrollProgressIndicator";
import Footer from "@/components/layout/Footer";
import { brand, hero, navigation } from "@/lib/content";

const display = localFont({
  src: [{ path: "./fonts/barlow-condensed-800.woff2", weight: "800" }],
  variable: "--font-display",
  display: "swap",
});
const body = localFont({
  src: "./fonts/manrope.woff2",
  weight: "200 800",
  variable: "--font-body",
  display: "swap",
});
const mono = localFont({
  src: "./fonts/jetbrains-mono.woff2",
  weight: "100 800",
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: `${brand.name} — ${brand.tagline}`,
  description: hero.supporting,
  applicationName: brand.name,
};
export const viewport: Viewport = {
  themeColor: "#11100e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body className="font-body antialiased">
        <CapabilityProvider>
          <MotionProvider>
            <a href="#main" className="skip-link">{navigation.skipLabel}</a>
            <Navbar />
            <ScrollProgressIndicator />
            <main id="main">{children}</main>
            <Footer />
          </MotionProvider>
        </CapabilityProvider>
      </body>
    </html>
  );
}
