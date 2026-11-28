import type { Metadata, Viewport } from "next";
import { Figtree, Outfit } from "next/font/google";
import "./globals.css";
import "@/styles/glass.css";

const body = Figtree({ variable: "--font-body", subsets: ["latin"] });
const heading = Outfit({ variable: "--font-heading", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://mzee-imc.vercel.app"),
  title: { default: "Mzee", template: "%s · Mzee" },
  description: "Gen Z, meet Mzee. Company for seniors, learning tools for volunteers.",
};

export const viewport: Viewport = {
  themeColor: "#7b2ff7",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${heading.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
