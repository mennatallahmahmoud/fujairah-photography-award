"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/components/providers/LanguageProvider";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getSettings,
  type SettingsData,
} from "@/services/settings";

export default function AccountFooter() {
  const { locale } = useLanguage();

  const messages =
    locale === "ar" ? arMessages : enMessages;

  const t = messages.footer;

  const [settings, setSettings] =
    useState<SettingsData | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadSettings() {
      try {
        const data = await getSettings(locale);

        if (isMounted) {
          setSettings(data);
        }
      } catch (error) {
        console.error(
          "Failed to load account footer settings:",
          error,
        );
      }
    }

    loadSettings();

    return () => {
      isMounted = false;
    };
  }, [locale]);

  if (!settings) {
    return null;
  }

  return (
    <footer
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="mt-auto w-full border-t border-[#19154f]/10 bg-[#f8f6f2]"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-5 py-5 text-center sm:flex-row sm:px-8 sm:text-start lg:px-10">
        {/* Copyright */}
        <p className="text-[11px] leading-6 text-[#19154f]/60">
          © 2017 - {new Date().getFullYear()}{" "}
          {settings.site_name}.{" "}
          {t.allRightsReserved}
        </p>

        {/* Powered By */}
        <div
          dir="ltr"
          className="flex items-center justify-center gap-2"
        >
          <span className="text-[10px] tracking-wide text-[#19154f]/50">
            Powered by
          </span>

          <Link
            href="https://smartv-demo.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Smart Vision"
            className="flex items-center"
          >
            <Image
              src="/images/sv-logo.png"
              alt="Smart Vision"
              width={80}
              height={40}
              className="h-8 w-auto object-contain"
            />
          </Link>
        </div>
      </div>
    </footer>
  );
}