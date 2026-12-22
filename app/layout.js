import { Cormorant_Garamond, Lato, IBM_Plex_Mono } from "next/font/google";
import Toaster from "@/components/Toaster";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600"],
});

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "600"],
});

export const metadata = {
  title: {
    default: "florist.co — Seasonal stems, hand-tied to order",
    template: "%s — florist.co",
  },
  description: "Botanical studio crafting seasonal arrangements in San Francisco. Same-day studio delivery.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${lato.variable} ${plexMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
