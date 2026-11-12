import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Usual · FTUSDT Protocol — RWA Stablecoin & Flash DeFi Interface",
  description:
    "Decentralized RWA-backed fiat stablecoin issuer redistributing 90% of protocol revenue via USD0, bUSD0 (USD0++), sUSD0, USUALx, and FTUSDT TRON/EVM Smart Contracts.",
  keywords: [
    "Usual Protocol",
    "FTUSDT",
    "USD0",
    "bUSD0",
    "USD0++",
    "USUAL",
    "USUALx",
    "RWA Stablecoin",
    "Flash Loans",
    "TRON",
    "DeFi",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full antialiased`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
