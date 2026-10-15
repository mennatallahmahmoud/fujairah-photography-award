"use client";

import Navbar from "@/components/layout/Navbar/Navbar";
import Footer from "@/components/layout/Footer/Footer";
import FocusCursor from "@/components/ui/FocusCursor/FocusCursor";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar />
      <FocusCursor />
      {children}
      <Footer />
    </>
  );
}