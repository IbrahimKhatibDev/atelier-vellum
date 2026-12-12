import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Atelier Vellum — Luxury Handmade Botanical Stationery",
  description:
    "Small-batch 300gsm deckle-edge cotton correspondence suites, solid brass wax seals, hand-dyed habotai silk ribbon, and kiln-pressed botanicals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[#f5f2eb] font-sans text-[#2c2420] antialiased selection:bg-[#9c7a82]/25 selection:text-[#2c2420]">
        {children}
      </body>
    </html>
  );
}
