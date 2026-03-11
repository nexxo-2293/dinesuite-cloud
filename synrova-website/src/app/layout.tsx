import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.dinesuite.com"),
  title: "DineSuite POS | Smart Restaurant & Hotel Management",
  description: "Next-gen POS, cloud management, and operational efficiency for modern restaurants and hotels.",
  keywords: ["Restaurant POS", "Hotel Management", "Cloud POS", "DineSuite", "Point of Sale", "Analytics"],
  openGraph: {
    title: "DineSuite POS | Smart POS & Hotel Management",
    description: "Streamline operations with intelligent Cloud POS, multi-property management, and real-time remote monitoring.",
    url: "https://www.dinesuite.com", // Replace with actual production domain
    siteName: "DineSuite",
    images: [
      {
        url: "/og-image.jpg", // Add this image to public folder eventually
        width: 1200,
        height: 630,
        alt: "DineSuite POS Dashboard",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DineSuite POS",
    description: "Next-gen POS, cloud management, and operational efficiency.",
    images: ["/og-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background text-foreground`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Navbar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
