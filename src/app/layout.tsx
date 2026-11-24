import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { BioluceNavigation, BioluceFooter } from "@/components/SiteChrome";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bioluce Tech Incorporated — Medical Supplies & Laboratory Equipment",
  description:
    "Explore medical supplies, clinical chemistry instruments, reagents, test kits, and laboratory equipment support from Bioluce.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <div className="site-shell">
          <BioluceNavigation />
          <main className="site-main">{children}</main>
          <BioluceFooter />
        </div>
      </body>
    </html>
  );
}
