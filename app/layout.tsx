import type { Metadata, Viewport } from "next";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import ClientLayout from "@/components/ClientLayout";

export const metadata: Metadata = {
  title: "Owl Nest",
  description: "A cozy nest for words you meet while reading.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/favicon.png",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Owl Nest",
  },
};

export const viewport: Viewport = {
  themeColor: "#7c9a7e",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        {/* iOS splash screen */}
        <link rel="apple-touch-startup-image" href="/assets/splash-screen.png" />
      </head>
      <body className="bg-[#faf7f2] min-h-screen">
        <ClientLayout>{children}</ClientLayout>
        <BottomNav />
      </body>
    </html>
  );
}
