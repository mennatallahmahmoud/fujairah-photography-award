// import type { Metadata } from "next";
// import { Cairo } from "next/font/google";

// import "./globals.css";

// import Navbar from "@/components/layout/Navbar/Navbar";
// import Footer from "@/components/layout/Footer/Footer";
// import FocusCursor from "@/components/ui/FocusCursor/FocusCursor";
// import LanguageProvider from "@/components/providers/LanguageProvider";

// const cairo = Cairo({
//   subsets: ["arabic", "latin"],
//   display: "swap",
// });

// export const metadata: Metadata = {
//   title: "Fujairah Photography Award",
//   description: "Fujairah International Photography Award",
//   icons: {
//     icon: "/Menna/fujairah-photography-award/images/FPA icon.png",
//   },
// };

// export default function RootLayout({
//   children,
// }: Readonly<{
//   children: React.ReactNode;
// }>) {
//   return (
//     <html lang="en" dir="ltr" className={cairo.className}>
//       <body className="min-h-screen">
//         <LanguageProvider>
//           <Navbar />
//           <FocusCursor />
//           {children}
//           <Footer />
//         </LanguageProvider>
//       </body>
//     </html>
//   );
// }

import type { Metadata } from "next";
import { Cairo } from "next/font/google";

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
    icon: "/Menna/fujairah-photography-award/images/FPA icon.png",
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
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}