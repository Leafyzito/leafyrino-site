import type { Metadata, Viewport } from "next";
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

const baseUrl = "https://leafyrino.leafyzito.dev";
const description =
  "Chatterino, with a little extra. A fork that brings together my favorite features from other forks, plus a few of my own.";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "Leafyrino",
  description,
  openGraph: {
    type: "website",
    title: "Leafyrino",
    description,
    url: baseUrl,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Leafyrino",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Leafyrino",
    description,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0c0a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <Script
          src="https://insights.leafyzito.dev/script.js"
          data-website-id="2c4229f4-a03e-4aee-be0c-9cc5d2d52ec5"
          data-host-url="https://insights.leafyzito.dev"
          data-auto-track="true"
          strategy="afterInteractive"
          data-performance="true"
        />
        <Script
          src="https://insights.leafyzito.dev/recorder.js"
          data-website-id="2c4229f4-a03e-4aee-be0c-9cc5d2d52ec5"
          data-sample-rate="1"
          data-mask-level="moderate"
          data-max-duration="300000"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
