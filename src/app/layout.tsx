import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/components/Navigation";
import { GestureProvider } from "@/components/GestureProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Phantom UI — Gesture Control Dashboard",
  description:
    "Configure, calibrate, and monitor your hand gesture browser controls. Mid-Air Developer Interface v2.0.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-obsidian text-gray-300 font-sans">
        {/* Background grid */}
        <div className="fixed inset-0 z-0 bg-grid opacity-40 pointer-events-none" />

        <GestureProvider>
          {/* Navigation sidebar */}
          <Navigation />

          {/* Main content area */}
          <main className="page-container relative z-10">{children}</main>
        </GestureProvider>
      </body>
    </html>
  );
}
