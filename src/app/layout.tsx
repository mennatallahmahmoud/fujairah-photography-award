
import Script from "next/script";
import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import Chatbot from "@/components/Chatbot/Chatbot";

import "./globals.css";
import LanguageProvider from "@/components/providers/LanguageProvider";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Fujairah Photography Award",
  description: "Fujairah International Photography Award",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" dir="ltr" className={cairo.className}>
      <body className="min-h-screen">
        <Script src="https://cdn.userway.org/widget.js" data-account="CeSHn0Dihl"></Script>
        <LanguageProvider>
          {children}
          <Chatbot />
        </LanguageProvider>
      </body>
    </html>
  );
}