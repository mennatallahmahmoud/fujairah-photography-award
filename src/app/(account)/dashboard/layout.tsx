import type { ReactNode } from "react";

import DashboardLayout from "@/dash-pages/layout/DashboardLayout";

export default function DashboardRouteLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
