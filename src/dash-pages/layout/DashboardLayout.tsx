"use client";

import { useState } from "react";
import { Menu } from "lucide-react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import DashboardSidebar from "@/dash-pages/layout/DashboardSidebar";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import styles from "./DashboardLayout.module.css";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const messages = isArabic ? arMessages : enMessages;
  const t = messages.dashboard;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div
      dir={isArabic ? "rtl" : "ltr"}
      className={styles.dashboardLayout}
    >
      {/* Shared Dashboard Background Pattern */}
      <div
        className={styles.dashboardPattern}
        aria-hidden="true"
      />

      {/* Dashboard Content Area */}
      <div className={styles.dashboardContent}>
        {/* Mobile Sidebar Backdrop */}
        {mobileMenuOpen && (
          <button
            type="button"
            aria-label={t.closeMenu}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-x-0 bottom-0 top-[116px] z-[60] cursor-pointer bg-[#08080c]/45 backdrop-blur-[2px] lg:hidden"
          />
        )}

        {/* Shared Sidebar */}
        <DashboardSidebar
          mobileMenuOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        {/* Main Content */}
        <main className={styles.dashboardMain}>
          {/* Mobile Page Controls */}
          <div className="mb-6 flex items-center justify-between gap-3 lg:hidden">
            <div className="flex items-center gap-2">
              <span className="h-5 w-[3px] rounded-full bg-[#ee6c4d]" />

              <p className="text-xs font-semibold tracking-[0.12em] text-[#19154f]">
                {t.memberArea}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.openMenu}
              aria-expanded={mobileMenuOpen}
              className="group flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#19154f]/10 bg-white text-[#19154f] transition-all duration-300 hover:border-[#ee6c4d]/40 hover:bg-[#19154f] hover:text-white"
            >
              <Menu
                size={19}
                strokeWidth={1.7}
                aria-hidden="true"
              />
            </button>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}