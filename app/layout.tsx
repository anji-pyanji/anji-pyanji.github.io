import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { siteContent } from "./content";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "cyrillic"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin", "cyrillic"] });

const fallbackSiteUrl = "https://angelina-pyankova-3d.dr-wallie.chatgpt.site";
const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? fallbackSiteUrl;
const siteUrl = configuredSiteUrl.endsWith("/")
  ? configuredSiteUrl
  : `${configuredSiteUrl}/`;
const ogImage = new URL("og-optical.png", siteUrl).toString();
const favicon = new URL("favicon.svg", siteUrl).toString();
const defaultCopy = siteContent.en;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: favicon },
  title: defaultCopy.meta.title,
  description: defaultCopy.meta.description,
  openGraph: {
    title: defaultCopy.meta.title,
    description: defaultCopy.meta.socialDescription,
    type: "website",
    images: [{ url: ogImage, width: 1536, height: 1024, alt: defaultCopy.meta.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultCopy.meta.title,
    description: defaultCopy.meta.socialDescription,
    images: [ogImage],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body></html>;
}
