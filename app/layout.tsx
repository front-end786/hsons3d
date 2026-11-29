import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://www.hsonslabel.com"),
  title: "Hsons Label & Printing Industries | Woven Labels, Faisalabad",
  description: "Faisalabad-based maker of OEKO-TEX® certified woven labels, satin labels, HD print labels and woven badges, since 1985.",
  openGraph: {
    type: "website",
    url: "/",
    title: "Hsons Label & Printing Industries | Woven Labels, Faisalabad",
    description: "Faisalabad-based maker of OEKO-TEX® certified woven labels, satin labels, HD print labels and woven badges, since 1985.",
    siteName: "Hsons Label & Printing Industries",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "Hsons Label & Printing Industries" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hsons Label & Printing Industries | Woven Labels, Faisalabad",
    description: "Faisalabad-based maker of OEKO-TEX® certified woven labels, satin labels, HD print labels and woven badges, since 1985.",
    images: ["/images/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
