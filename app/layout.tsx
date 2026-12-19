import type { Metadata } from "next";
import "./globals.css";
import GlobalProjectChat from "./components/GlobalProjectChat";

export const metadata: Metadata = {
  title: "Archi Pure | Architecture & 3D Visualization",
  description:
    "Archi Pure - Architectural design, 3D modeling and photorealistic visualization.",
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
      </body>
    </html>
  );
}