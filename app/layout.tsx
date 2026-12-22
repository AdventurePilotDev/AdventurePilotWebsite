import type { Metadata } from "next";
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import RevealScript from "./components/RevealScript";

const DESCRIPTION =
  "AdventurePilot has been carefully crafted and tuned to optimize your Openpilot experience with your favorite adventure vehicle.";

export const metadata: Metadata = {
  metadataBase: new URL("https://adventurepilot.dev"),
  // per pages override via their own metadata / generateMetadata; the
  // template keeps "Page — AdventurePilot" consistent everywhere
  title: {
    default: "AdventurePilot",
    template: "%s — AdventurePilot",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    title: "AdventurePilot",
    description: DESCRIPTION,
    url: "/",
    siteName: "AdventurePilot",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "AdventurePilot — End to End for All",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AdventurePilot",
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/ap_logo_diamond.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Overpass:wght@700;800;900&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Header />
        {children}
        <Footer />
        <RevealScript />
      </body>
    </html>
  );
}