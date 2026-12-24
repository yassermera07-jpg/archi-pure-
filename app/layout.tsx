import type { Metadata, Viewport } from "next";
import "./globals.css";
import GlobalProjectChat from "./components/GlobalProjectChat";
import PWARegister from "./components/PWARegister";

export const metadata: Metadata = {
  title: "Archi Pure | Architecture & 3D Visualization",
  description:
    "Archi Pure - Architectural design, 3D modeling and photorealistic visualization.",
  applicationName: "Archi Pure",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icon-192.png", sizes: "192x192" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#242521",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col">
        {children}
        <GlobalProjectChat />
        <PWARegister />
      </body>
    </html>
  );
}