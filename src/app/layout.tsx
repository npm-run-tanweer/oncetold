import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Instrument_Serif } from "next/font/google";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { Toaster } from "@/components/user-interface/toaster";
import { BRAND_INK } from "@/configuration/brand";
import { product } from "@/configuration/product";

import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${product.name}: ${product.tagline}`,
    template: `%s | ${product.name}`,
  },
  description: product.description,
  applicationName: product.name,
};

export const viewport: Viewport = {
  themeColor: BRAND_INK,
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={combineClassNames(
        GeistSans.variable,
        GeistMono.variable,
        instrumentSerif.variable,
      )}
    >
      {/* Browser extensions add attributes of their own. */}
      <body suppressHydrationWarning>
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
