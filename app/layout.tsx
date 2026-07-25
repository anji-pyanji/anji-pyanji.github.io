import type { Metadata } from "next";
import { headers } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? (host?.includes("localhost") ? "http" : "https");
  const origin = host ? `${protocol}://${host}` : "https://angelina-pyankova.com";
  const ogImage = `${origin}/og-optical.png`;

  return {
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
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body className={`${geistSans.variable} ${geistMono.variable}`}>{children}</body></html>;
}
