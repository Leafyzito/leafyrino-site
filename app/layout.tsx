import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://leafyrino.leafyzito.dev";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Leafyrino",
  description: "Leafyrino - Unique features and capabilities",
  icons: {
    icon: "/leafyrino-logo.png",
    shortcut: "/leafyrino-logo.png",
    apple: "/leafyrino-logo.png",
  },
  openGraph: {
    type: "website",
    title: "Leafyrino",
    description: "Leafyrino - Unique features and capabilities",
    url: siteUrl,
    images: [
      {
        url: "/leafyrino-logo.png",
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
    images: ["/leafyrino-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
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
