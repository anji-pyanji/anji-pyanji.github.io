import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const fallbackSiteUrl = "https://angelina-pyankova-3d.dr-wallie.chatgpt.site";
const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? fallbackSiteUrl;
const siteUrl = configuredSiteUrl.endsWith("/")
  ? configuredSiteUrl
  : `${configuredSiteUrl}/`;
const ogImage = new URL("og-optical.png", siteUrl).toString();
const favicon = new URL("favicon.svg", siteUrl).toString();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: favicon },
  title: "Angelina Pyankova — 3D Artist",
  description: "3D portfolio by Angelina Pyankova, featuring archviz, product design, modelling, rendering, and real-time 3D.",
  openGraph: {
    title: "Angelina Pyankova — 3D Artist",
    description: "Archviz, product design, modelling, rendering, and real-time 3D.",
    type: "website",
    images: [{ url: ogImage, width: 1536, height: 1024, alt: "Angelina Pyankova — 3D Artist" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Angelina Pyankova — 3D Artist",
    description: "Archviz, product design, modelling, rendering, and real-time 3D.",
    images: [ogImage],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body></html>;
}
