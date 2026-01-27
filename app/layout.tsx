import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

import leafyrinoLogo from "@/public/leafyrino-logo.png";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const baseUrl =
  process.env.HOMEPAGE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "https://leafyrino.leafyzito.dev");

// Construct absolute URL for the image
const imageUrl = `${baseUrl.replace(/\/$/, "")}/leafyrino-logo.png`;

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "Leafyrino",
  description: "Leafyrino - Unique features and capabilities",
  openGraph: {
    type: "website",
    title: "Leafyrino",
    description: "Leafyrino - Unique features and capabilities",
    url: baseUrl,
    images: [
      {
        url: imageUrl,
        width: 1200,
        height: 1200,
        alt: "Leafyrino Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Leafyrino",
    description: "Leafyrino - Unique features and capabilities",
    images: [imageUrl],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href={leafyrinoLogo.src} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Script
          src="https://insights.folhinhabot.com/script.js"
          data-website-id="2c4229f4-a03e-4aee-be0c-9cc5d2d52ec5"
          data-host-url="https://insights.folhinhabot.com"
          data-auto-track="true"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
