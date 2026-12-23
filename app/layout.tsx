import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";
import { LocaleProvider } from "@/components/locale-context";
import Header from "@/components/header";
import Footer from "@/components/footer";
import WhatsAppFloat from "@/components/whatsapp-float";
import { Toaster } from "sonner";
import { OrganizationSchema, WebSiteSchema } from "@/components/schemas/organization-schema";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: '#ffffff',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'https://barrerawallpaper.com'),
  title: {
    default: "Barrera Wallpaper — Wallpaper Installation & Design Miami",
    template: "%s | Barrera Wallpaper",
  },
  description: "Professional wallpaper installation and custom wallpaper design in Miami & North Miami Beach by Oscar Barrera. Residential and commercial wallpaper installer serving Miami-Dade County, Sunny Isles Beach and Palm Beach.",
  keywords: "Barrera Wallpaper, Oscar Barrera, wallpaper installation Miami, wallpaper installer Miami, wallpaper installation North Miami Beach, residential wallpaper installation, commercial wallpaper installation, wallpaper design and installation Miami, premium wallpaper, SYSTEXX",
  authors: [{ name: "Oscar Barrera", url: "https://barrerawallpaper.com/about/" }],
  creator: "Barrera Wallpaper",
  publisher: "Barrera Wallpaper",
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  alternates: {
    canonical: '/',
    languages: {
      'en-US': '/',
      'es-US': '/',
    },
  },
  openGraph: {
    title: "Barrera Wallpaper - Premium Wall Coverings",
    description: "Transform your space with premium wallpaper designs by Oscar Barrera. AI-powered custom designs, professional installation.",
    siteName: "Barrera Wallpaper",
    locale: "en_US",
    alternateLocale: "es_US",
    type: "website",
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Barrera Wallpaper - Premium Wall Coverings',
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Barrera Wallpaper - Premium Wall Coverings",
    description: "Transform your space with premium wallpaper designs by Oscar Barrera",
    images: ['/og-image.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased min-h-screen bg-white">
        <OrganizationSchema />
        <WebSiteSchema />
        <Providers>
          <LocaleProvider>
            <div className="flex flex-col min-h-screen">
              <Header />
              <main className="flex-grow">
                {children}
              </main>
              <Footer />
              <WhatsAppFloat />
            </div>
            <Toaster position="top-center" />
          </LocaleProvider>
        </Providers>
      </body>
    </html>
  );
}