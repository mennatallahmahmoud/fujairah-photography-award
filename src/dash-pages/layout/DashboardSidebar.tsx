"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  UserRound,
  Camera,
  ClipboardCheck,
  Images,
  FolderOpen,
  LogOut,
  LoaderCircle,
  X,
  Aperture,
} from "lucide-react";

import styles from "./DashboardSidebar.module.css";

import {
  AUTH_EVENT,
  TOKEN_KEY,
  USER_KEY,
  logoutRequest,
  notifyAuthChanged,
  type AuthUser,
} from "@/services/dashboard/auth";

import { useLanguage } from "@/components/providers/LanguageProvider";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

type DashboardSidebarProps = {
  mobileMenuOpen: boolean;
  onClose: () => void;
};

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

const navigationItems = [
  {
    key: "profile",
    href: "/dashboard",
    icon: UserRound,
  },
  {
    key: "participation",
    href: "/dashboard/participation",
    icon: Camera,
  },
  {
    key: "participationStatus",
    href: "/dashboard/participation-status",
    icon: ClipboardCheck,
  },
  {
    key: "allParticipations",
    href: "/dashboard/all-participations",
    icon: Images,
  },
  {
    key: "documents",
    href: "/dashboard/documents",
    icon: FolderOpen,
  },
] as const;

export default function DashboardSidebar({
  mobileMenuOpen,
  onClose,
}: DashboardSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isArabic } = useLanguage();

  const messages = isArabic ? arMessages : enMessages;
  const t = messages.dashboard;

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

  // Close the mobile drawer with Escape.
  useEffect(() => {
    if (!mobileMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen, onClose]);

  // Prevent the page behind the drawer from scrolling on mobile.
  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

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
      onClose();

      router.replace("/");
    } catch {
      setLogoutError(t.logoutNetworkError);
    } finally {
      setIsLoggingOut(false);
    }
  }

  const sidebarSide = isArabic ? "left-0" : "right-0";

  const closedTransform = isArabic
    ? "-translate-x-full"
    : "translate-x-full";

  return (
    <aside
      dir={isArabic ? "rtl" : "ltr"}
      aria-label={t.navigation}
      aria-hidden={undefined}
      className={`
        ${styles.sidebarShell}
        ${isArabic ? styles.sidebarShadowArabic : styles.sidebarShadowEnglish}
        fixed ${sidebarSide} top-[116px] z-[70]
        flex h-[calc(100dvh-116px)] w-[min(86vw,310px)]
        flex-col border-[#19154f]/10 bg-[#f8f6f2]
        transition-transform duration-300 ease-out
        ${mobileMenuOpen ? "translate-x-0" : closedTransform}

        lg:sticky lg:top-[116px] lg:z-auto
        lg:left-auto lg:right-auto
        lg:h-[calc(100vh-116px)] lg:w-[280px]
        lg:min-w-[280px] lg:shrink-0
        lg:translate-x-0 lg:border-x

        lg:relative isolate
      `}
    >
      {/* Background Pattern */}
      <div
        className={styles.sidebarPattern}
        aria-hidden="true"
      >
        <div className={styles.sidebarCoralPattern} />
      </div>

      {/* Sidebar Content */}
      <div
        className={`
          ${styles.sidebarContent}
          relative z-10
          flex min-h-0 flex-1 flex-col
          overflow-x-hidden overflow-y-auto
        `}
      >
        {/* Welcome */}
        <div className="shrink-0 px-5 pb-5 pt-6 sm:px-6">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#19154f]/10 bg-white text-[#19154f]">
              <UserRound
                size={21}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="mb-1 text-[11px] text-[#8f8d96]">
                {t.welcome}
              </p>

              <p className="truncate text-sm font-semibold text-[#19154f]">
                {user?.name || t.member}
              </p>
            </div>
          </div>

          <p className="mt-4 text-[11px] leading-6 text-[#8f8d96]">
            {t.welcomeDescription}
          </p>
        </div>

        <div className="mx-5 h-px shrink-0 bg-[#19154f]/10 sm:mx-6" />

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 sm:px-4">
          <p className="mb-3 px-3 text-[9px] font-semibold tracking-[0.16em] text-[#8f8d96]">
            {t.navigation}
          </p>

          <div className="space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                item.href === "/dashboard"
                  ? pathname === "/dashboard" ||
                    pathname === "/dashboard/"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.key}
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive ? "page" : undefined}
                  className={`
                    group relative flex min-h-[46px]
                    items-center gap-3 rounded-lg px-3 py-3
                    transition-colors duration-200
                    ${
                      isActive
                        ? "bg-[#19154f] text-white"
                        : "text-[#65616f] hover:bg-[#ee6c4d] hover:text-white"
                    }
                  `}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-2 w-[3px] rounded-full bg-[#ee6c4d] ${
                        isArabic ? "right-0" : "left-0"
                      }`}
                    />
                  )}

                  <Icon
                    size={18}
                    strokeWidth={1.7}
                    className={`
                      shrink-0 transition-colors duration-200
                      ${
                        isActive
                          ? "text-white"
                          : "text-[#8f8d96] group-hover:text-[#ee6c4d]"
                      }
                    `}
                    aria-hidden="true"
                  />

                  <span
                    className={`min-w-0 flex-1 text-[12px] ${
                      isActive ? "font-semibold" : "font-medium"
                    }`}
                  >
                    {t.items[item.key]}
                  </span>

                </Link>
              );
            })}
          </div>
        </nav>

        {/* Bottom Actions */}
        <div className="mt-auto shrink-0 px-3 pb-5 sm:px-4">
          {logoutError && (
            <p
              role="alert"
              aria-live="polite"
              className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-700"
            >
              {logoutError}
            </p>
          )}

          <div className="mb-3 h-px bg-[#19154f]/10" />

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut || !token}
            aria-busy={isLoggingOut}
            aria-label={isLoggingOut ? t.loggingOut : t.logout}
            className="group relative flex min-h-[44px] w-full cursor-pointer items-center gap-3 overflow-hidden rounded-lg px-3 py-3 text-[#65616f] transition-all duration-300 hover:bg-white hover:text-[#ee6c4d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-[#ee6c4d]/[0.06] transition-transform duration-500 group-hover:translate-x-full" />

            {isLoggingOut ? (
              <LoaderCircle
                size={18}
                className="relative z-10 animate-spin"
                aria-hidden="true"
              />
            ) : (
              <LogOut
                size={18}
                strokeWidth={1.7}
                className={`relative z-10 ${
                  isArabic ? "" : "rotate-180"
                }`}
                aria-hidden="true"
              />
            )}

            <span className="relative z-10 text-xs font-semibold">
              {isLoggingOut ? t.loggingOut : t.logout}
            </span>
          </button>

        </div>
      </div>
    </aside>
  );
}
