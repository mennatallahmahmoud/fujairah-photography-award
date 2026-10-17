
"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, LoaderCircle, UserRound } from "lucide-react";

import {
  AUTH_EVENT,
  TOKEN_KEY,
  USER_KEY,
  logoutRequest,
  notifyAuthChanged,
  type AuthUser,
} from "@/services/dashboard/auth";

import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  LanguageSwitch,
  SocialLinks,
} from "@/components/layout/Navbar/Navbar";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

function subscribeToAuth(callback: () => void) {
  window.addEventListener(AUTH_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(AUTH_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getTokenSnapshot() {
  return window.sessionStorage.getItem(TOKEN_KEY);
}

function getUserSnapshot() {
  return window.sessionStorage.getItem(USER_KEY);
}

function getServerSnapshot() {
  return null;
}

export default function AccountNavbar() {
  const router = useRouter();
  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const messages = isArabic ? arMessages : enMessages;
  const t = messages.auth.navbar;

  const token = useSyncExternalStore(
    subscribeToAuth,
    getTokenSnapshot,
    getServerSnapshot
  );

  const userSnapshot = useSyncExternalStore(
    subscribeToAuth,
    getUserSnapshot,
    getServerSnapshot
  );

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  let user: AuthUser | null = null;

  if (userSnapshot) {
    try {
      user = JSON.parse(userSnapshot) as AuthUser;
    } catch {
      user = null;
    }
  }

  const logoSrc = isArabic
    ? "/Menna/fujairah-photography-award/images/Fujairah Photography Award-02-ar.png"
    : "/Menna/fujairah-photography-award/images/Fujairah Photography Award-02.png";

  async function handleLogout() {
    if (!token || isLoggingOut) return;

    setIsLoggingOut(true);
    setLogoutError("");

    try {
      const result = await logoutRequest(
        token,
        isArabic ? "ar" : "en"
      );

      if (!result.ok) {
        setLogoutError(
          result.data.message || t.logoutErrorFallback
        );
        return;
      }

      window.sessionStorage.removeItem(TOKEN_KEY);
      window.sessionStorage.removeItem(USER_KEY);

      notifyAuthChanged();

      router.replace("/login");
    } catch {
      setLogoutError(t.logoutNetworkError);
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header
      dir={isArabic ? "rtl" : "ltr"}
      className="fixed inset-x-0 top-0 z-50 w-full"
    >
      {/* Utility Bar */}
      <div className="border-b border-white/[0.07] bg-[#100d2f]">
        <div className="mx-auto flex h-[40px] items-center justify-between px-6 sm:px-8 lg:px-10">
          <SocialLinks isLight={true} />
          <LanguageSwitch isLight={true} />
        </div>
      </div>

      {/* Logo Bar */}
      <div className="border-b border-[#19154f]/10 bg-[#f8f6f2]">
        <div className="mx-auto flex min-h-[76px] max-w-[1440px] items-center justify-between gap-3 px-4 py-1 sm:px-8 lg:px-10">
          <Link
            href="/"
            aria-label="Fujairah Photography Award"
            className="relative flex h-[48px] w-[155px] shrink-0 items-center sm:h-[60px] sm:w-[225px]"
          >
            <Image
              src={logoSrc}
              alt="Fujairah Photography Award"
              width={225}
              height={60}
              priority
              className="h-auto w-full object-contain"
            />
          </Link>

          {token && (
            <div className="flex min-w-0 items-center gap-2 sm:gap-4">
              {/* Welcome Message */}
              <div className="flex min-w-0 items-center gap-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#19154f]/10 bg-white text-[#19154f] sm:h-10 sm:w-10">
                  <UserRound
                    size={18}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </span>

                <div className="min-w-0">
                  <p className="text-[10px] font-medium tracking-[0.08em] text-[#8f8d96] sm:text-xs">
                    {t.welcome}
                  </p>

                  <p className="max-w-[95px] truncate text-xs font-semibold text-[#19154f] sm:max-w-[180px] sm:text-sm">
                    {user?.name || t.member}
                  </p>
                </div>
              </div>

              {/* Logout Button */}
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                aria-busy={isLoggingOut}
                aria-label={isLoggingOut ? t.loggingOut : t.logout}
                title={isLoggingOut ? t.loggingOut : t.logout}
                className="group relative inline-flex h-10 w-10 shrink-0 cursor-pointer flex-row-reverse items-center justify-center gap-2 overflow-hidden rounded-full bg-[#19154f] text-white transition-all duration-500 hover:bg-[#ee6c4d] hover:shadow-[0_8px_24px_rgba(238,108,77,0.24)] disabled:cursor-not-allowed disabled:opacity-60 sm:h-10 sm:w-auto sm:px-5"
              >
                {/* Hover Sweep */}
                <span className="absolute inset-0 -translate-x-full bg-white/[0.12] transition-transform duration-500 group-hover:translate-x-full" />

                {/* Logout Icon */}
                {isLoggingOut ? (
                  <LoaderCircle
                    size={17}
                    className="relative z-10 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <LogOut
                    size={17}
                    strokeWidth={1.8}
                    className={`relative z-10 transition-transform duration-500 group-hover:translate-x-[1px] ${
                      isArabic ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                )}

                {/* Logout Label */}
                <span className="relative z-10 hidden text-sm font-medium sm:inline">
                  {isLoggingOut ? t.loggingOut : t.logout}
                </span>
              </button>
            </div>
          )}
        </div>

        {logoutError && token && (
          <div
            role="alert"
            aria-live="polite"
            className="mx-auto max-w-[1440px] px-4 pb-3 text-end text-xs text-red-700 sm:px-8 lg:px-10"
          >
            {logoutError}
          </div>
        )}
      </div>
    </header>
  );
}
