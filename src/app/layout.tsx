import type { Metadata } from "next";
import { Cormorant_Garamond, Great_Vibes, Pinyon_Script, Quicksand } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-serif" });
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script" });
const name = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-name" });
const sans = Quicksand({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-quicksand" });

export const metadata: Metadata = {
  title: "A Sweet Little Invitation · Alleta's Seventeen",
  description: "You're invited to Alleta's Sweet Seventeen. December 18, 2026 at Djati Seruni Cafe. An evening of pastel dreams and sweet memories.",
  openGraph: { title: "You're invited · Alleta's Sweet Seventeen", description: "December 18, 2026 · Djati Seruni Cafe · Pastel colors only", locale: "en_US", type: "website" },
  robots: { index: false, follow: false },
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${serif.variable} ${script.variable} ${name.variable} ${sans.variable}`}><body>{children}</body></html>;
}
