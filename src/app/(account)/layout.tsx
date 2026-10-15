import type { ReactNode } from "react";

import AccountNavbar from "@/dash-pages/layout/AccountNavbar";
import AccountFooter from "@/dash-pages/layout/AccountFooter";

export default function AccountLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f6f2]">
      <AccountNavbar />

      <main className="flex flex-1 flex-col pt-[116px]">
        {children}
      </main>

      <AccountFooter />
    </div>
  );
}
