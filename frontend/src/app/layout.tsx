import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import { BlockchainContextProvider } from "./providers/blockchain.provider";
import NavBar from "./navbar";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: {
    default: "NFTicket | Concert tickets on-chain",
    template: "%s | NFTicket",
  },
  description:
    "Browse concerts, pick a seat, and mint an NFT ticket from your wallet.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${oswald.variable} font-sans`}>
        <BlockchainContextProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-venue-gold focus:px-4 focus:py-2 focus:text-venue-bg"
          >
            Skip to content
          </a>
          <NavBar />
          <div id="main">{children}</div>
        </BlockchainContextProvider>
      </body>
    </html>
  );
}
