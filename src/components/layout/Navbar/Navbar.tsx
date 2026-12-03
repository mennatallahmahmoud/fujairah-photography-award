"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LogIn,
  LogOut,
  LoaderCircle,
  LayoutDashboard,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import {
  TOKEN_KEY,
  USER_KEY,
  AUTH_EVENT,
  logoutRequest,
  notifyAuthChanged,
} from "@/services/dashboard/auth";
import {
  getSettings,
  type SettingsSocial,
} from "@/services/site/settings";

type DropdownItem = {
  label: string;
  href: string;
};

type NavItem = {
  label: string;
  href?: string;
  dropdown?: DropdownItem[];
};

const navItems: NavItem[] = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "About",
    dropdown: [
      {
        label: "About Us",
        href: "/about2",
      },
      {
        label: "Leadership Message",
        href: "/about/leadership",
      },
    ],
  },
  // {
  //   label: "The Award",
  //   dropdown: [
  //     {
  //       label: "Award Timeline",
  //       href: "/award/timeline",
  //     },
  //     {
  //       label: "Award Categories",
  //       href: "/award/categories",
  //     },
  //   ],
  // },
  {
    label: "Award Categories",
    href: "/award/categories",
  },
  {
    label: "AI Award",
    href: "/ai-award",
  },
  {
    label: "Jury",
    href: "/jury",
  },
  {
    label: "Events",
    dropdown: [
      {
        label: "Workshops",
        href: "/events/workshops",
      },
      // {
      //   label: "Rounds",
      //   href: "/events/rounds",
      // },
    ],
  },
  {
    label: "Media",
    dropdown: [
      {
        label: "News",
        href: "/media/news",
      },
      {
        label: "Photo Gallery",
        href: "/media/photo-gallery",
      },
      {
        label: "Video Gallery",
        href: "/media/video-gallery",
      },
    ],
  },
  // {
  //   label: "Sponsors",
  //   href: "/sponsors",
  // },
  {
    label: "Contact Us",
    href: "/contact",
  },
];

const navbarTranslations = {
  en: enMessages.navbar,
  ar: arMessages.navbar,
} as const;

type NavbarTranslationKey = keyof typeof enMessages.navbar;

function getNavTranslationKey(label: string): NavbarTranslationKey {
  const keys: Record<string, NavbarTranslationKey> = {
    "Home": "home",
    "About": "about",
    "About Us": "aboutUs",
    "Leadership Message": "leadershipMessage",
    "The Award": "theAward",
    "Award Timeline": "awardTimeline",
    "Award Categories": "awardCategories",
    "AI Award": "aiAward",
    "Jury": "jury",
    "Events": "events",
    "Workshops": "workshops",
    "Rounds": "rounds",
    "Media": "media",
    "News": "news",
    "Photo Gallery": "photoGallery",
    "Video Gallery": "videoGallery",
    // "Sponsors": "sponsors",
    "Contact Us": "contactUs",
    "Login": "login",
    "Dashboard": "dashboard",
  };

  return keys[label];
}

const lightNavbarPaths = [
  "/about",
  "/about/leadership",
  "/about/ceo-vision",
  "/about/chairman-vision",
  "/certificate",
  "/rating",
  "/about2",


  "/award/categories",
  "/award/categories/details",
  "/ai-award",
  "/ai-award/register",
  "/media/news",
  "/media/news/details",
  "/media/photo-gallery",
  "/media/photo-gallery/details",
  "/media/video-gallery",
  "/jury", 
  "/contact", 
  "/events/workshops",
];

/* =========================================================
   MAIN NAV DROPDOWN ICON
   ========================================================= */

function ChevronDown({ isOpen }: { isOpen: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`relative flex h-3 w-3 shrink-0 items-center justify-center transition-transform duration-300 ${
        isOpen ? "rotate-180" : ""
      }`}
    >
      <span
        className={`absolute h-[4px] w-[4px] rotate-45 border-b border-r transition-colors duration-300 ${
          isOpen
            ? "border-[#ee6c4d]"
            : "border-current opacity-50"
        }`}
      />
    </span>
  );
}

/* =========================================================
   MOBILE DROPDOWN ICON
   ========================================================= */

function DropdownIcon({ light = false }: { light?: boolean }) {
  return (
    <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
      <span
        className={`absolute left-0 top-0  h-[5px] w-[5px] border-l border-t transition-all duration-300 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px] group-hover:border-[#ee6c4d] ${
          light
            ? "border-[#19154f]/25"
            : "border-white/30"
        }`}
      />

      <span
        className={`absolute right-0 top-0 h-[5px] w-[5px] border-r border-t transition-all duration-300 group-hover:translate-x-[1px] group-hover:-translate-y-[1px] group-hover:border-[#ee6c4d] ${
          light
            ? "border-[#19154f]/25"
            : "border-white/30"
        }`}
      />

      <span
        className={`absolute bottom-0 left-0 h-[5px] w-[5px] border-b border-l transition-all duration-300 group-hover:-translate-x-[1px] group-hover:translate-y-[1px] group-hover:border-[#ee6c4d] ${
          light
            ? "border-[#19154f]/25"
            : "border-white/30"
        }`}
      />

      <span
        className={`absolute bottom-0 right-0 h-[5px] w-[5px] border-b border-r transition-all duration-300 group-hover:translate-x-[1px] group-hover:translate-y-[1px] group-hover:border-[#ee6c4d] ${
          light
            ? "border-[#19154f]/25"
            : "border-white/30"
        }`}
      />

      <span
        className={`absolute left-1/2 top-1/2 h-[2px] w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300 group-hover:scale-150 group-hover:bg-[#ee6c4d] ${
          light
            ? "bg-[#19154f]/35"
            : "bg-white/45"
        }`}
      />
    </span>
  );
}

/* =========================================================
    LANGUAGE SWITCH
   ========================================================= */

export function LanguageSwitch({
  isLight,
  mobile = false,
}: {
  isLight: boolean;
  mobile?: boolean;
}) {
  const { locale, setLocale } = useLanguage();

  const isArabic = locale === "ar";

  const handleLanguageChange = (nextLocale: "en" | "ar") => {
    if (nextLocale === locale) {
      return;
    }

    setLocale(nextLocale);
  };

  return (
    // <div dir="ltr"
    //   className={`group relative flex h-[34px] items-center rounded-full border p-[3px] transition-all duration-500 ${
    //     mobile
    //       ? isLight
    //         ? "border-[#19154f]/10 bg-[#19154f]/[0.035]"
    //         : "border-white/[0.14] bg-white/[0.055]"
    //       : isLight
    //         ? "border-white/[0.14] bg-white/[0.045]"
    //         : "border-[#19154f]/15 bg-[#19154f]/[0.035]"
    //   }`}
    // >
    <div dir="ltr"
      className={`group relative flex h-[34px] items-center rounded-full p-[3px] transition-all duration-500 bg-[#fdfdfd]`}
    >
      {/* Active background */}
      {/* <span
        className={`absolute bottom-[3px] top-[3px] w-[34px] rounded-full transition-all duration-500 ${
          isArabic
            ? "right-[3px]"
            : "left-[3px]"
        } ${
          mobile
            ? "bg-[#ee6c4d] shadow-[0_4px_16px_rgba(238,108,77,0.24)]"
            : isLight
              ? "bg-[#ee6c4d] shadow-[0_4px_16px_rgba(238,108,77,0.28)]"
              : "bg-[#19154f] shadow-[0_4px_14px_rgba(25,21,79,0.18)]"
        }`}
      /> */}
      <span
        className={`absolute bottom-[3px] top-[3px] w-[34px] rounded-full transition-all duration-500 bg-[#ee6c4d] shadow-[0_4px_16px_rgba(238,108,77,0.28)] ${
          isArabic
            ? "right-[3px]"
            : "left-[3px]"
        }`}
      />

      {/* English */}
      <button
        type="button"
        onClick={() => handleLanguageChange("en")}
        aria-label="English"
        className={`relative z-10 flex h-full w-[34px] items-center justify-center rounded-full text-[8px] font-semibold tracking-[0.16em] transition-all duration-300 `}
      >
        EN
      </button>

      {/* Divider */}
      <span
        className={`relative z-10 mx-[1px] h-3 w-px transition-colors duration-300 ${
          mobile
            ? isLight
              ? "bg-[#19154f]/10"
              : "bg-white/10"
            : isLight
              ? "bg-white/10"
              : "bg-[#19154f]/10"
        }`}
      />

      {/* Arabic */}
      <button
        type="button"
        onClick={() => handleLanguageChange("ar")}
        aria-label="Arabic"
        className={`relative z-10 flex h-full min-w-[38px] items-center justify-center rounded-full px-2 text-[9px] font-medium tracking-[0.08em] transition-all duration-300`}
      >
        AR
      </button>
    </div>
  );
}

/* =========================================================
    SOCIAL LINKS
   ========================================================= */

export function SocialLinks({ isLight }: { isLight: boolean }) {
  const { locale } = useLanguage();

  const [social, setSocial] =
    useState<SettingsSocial | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadSocialLinks() {
      try {
        const settings =
          await getSettings(locale);

        if (!isMounted) return;

        setSocial(settings.social);
      } catch (error) {
        if (!isMounted) return;

        console.error(
          "Failed to load social links:",
          error,
        );
      }
    }

    loadSocialLinks();

    return () => {
      isMounted = false;
    };
  }, [locale]);

  const isValidUrl = (
    value?: string | null,
  ) => {
    if (
      !value ||
      !value.trim() ||
      value.trim() === "0"
    ) {
      return false;
    }

    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  };

  const iconClass = `group relative flex h-[30px] w-[30px] items-center justify-center overflow-hidden rounded-full border transition-all duration-500 border-[#19154f]/10 
                      bg-[#fdfdfd] text-[#19154f] hover:border-[#ee6c4d]/50 hover:bg-[#ee6c4d] hover:text-white hover:shadow-[0_6px_20px_rgba(238,108,77,0.22)]`;

  if (!social) {
    return (
      <div className="flex min-h-[30px] items-center gap-1.5" />
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      {/* Instagram */}
      {isValidUrl(social.instagram) && (
        <Link
          href={social.instagram!}
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram"
          className={iconClass}
        >
          <span className="absolute inset-0 -translate-y-full rounded-full bg-white/20 transition-transform duration-500 group-hover:translate-y-0" />

          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110"
          >
            <rect
              x="3.5"
              y="3.5"
              width="17"
              height="17"
              rx="5"
              stroke="currentColor"
              strokeWidth="1.5"
            />

            <circle
              cx="12"
              cy="12"
              r="4"
              stroke="currentColor"
              strokeWidth="1.5"
            />

            <circle
              cx="17.3"
              cy="6.7"
              r="1"
              fill="currentColor"
            />
          </svg>
        </Link>
      )}

      {/* Facebook */}
      {isValidUrl(social.facebook) && (
        <Link
          href={social.facebook!}
          target="_blank"
          rel="noreferrer"
          aria-label="Facebook"
          className={iconClass}
        >
          <span className="absolute inset-0 -translate-y-full rounded-full bg-white/20 transition-transform duration-500 group-hover:translate-y-0" />

          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 transition-transform duration-500 group-hover:-translate-y-[1px] group-hover:scale-110"
          >
            <path d="M13.7 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.5-1.5h1.7V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2V10H8v3h2.4v8h3.3Z" />
          </svg>
        </Link>
      )}

      {/* X / Twitter */}
      {isValidUrl(social.twitter) && (
        <Link
          href={social.twitter!}
          target="_blank"
          rel="noreferrer"
          aria-label="X"
          className={iconClass}
        >
          <span className="absolute inset-0 -translate-y-full rounded-full bg-white/20 transition-transform duration-500 group-hover:translate-y-0" />

          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817-5.964 6.817H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
          </svg>
        </Link>
      )}


      {/* LinkedIn */}
      {isValidUrl(social.linkedin) && (
        <Link
          href={social.linkedin!}
          target="_blank"
          rel="noreferrer"
          aria-label="LinkedIn"
          className={iconClass}
        >
          <span className="absolute inset-0 -translate-y-full rounded-full bg-white/20 transition-transform duration-500 group-hover:translate-y-0" />

          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 transition-transform duration-500 group-hover:scale-110"
          >
            <path d="M5.2 8.2A1.9 1.9 0 1 0 5.2 4.4a1.9 1.9 0 0 0 0 3.8ZM3.5 9.8h3.4V20H3.5V9.8Zm5.5 0h3.3v1.4h.1c.5-.9 1.6-1.9 3.5-1.9 3.7 0 4.4 2.4 4.4 5.5V20h-3.4v-4.6c0-1.1 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5V20H9V9.8Z" />
          </svg>
        </Link>
      )}

      {/* TikTok */}
      {isValidUrl(social.tiktok) && (
        <Link
          href={social.tiktok!}
          target="_blank"
          rel="noreferrer"
          aria-label="TikTok"
          className={iconClass}
        >
          <span className="absolute inset-0 -translate-y-full rounded-full bg-white/20 transition-transform duration-500 group-hover:translate-y-0" />

          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="currentColor"
            xmlns="http://www.w3.org/2000/svg"
            className="relative z-10 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110"
          >
            <path d="M19.3 7.1a5.7 5.7 0 0 1-3.5-1.2v8.3a5.8 5.8 0 1 1-5-5.7v3a2.8 2.8 0 1 0 2 2.7V2h3a5.7 5.7 0 0 0 3.5 2.6v2.5Z" />
          </svg>
        </Link>
      )}
    </div>
  );
}

/* =========================================================
    LOGIN BUTTON
   ========================================================= */


function LoginButton({
  isLight,
  mobile = false,
  isAuthenticated,
  isLoggingOut,
  onLogout,
}: {
  isLight: boolean;
  mobile?: boolean;
  isAuthenticated: boolean;
  isLoggingOut: boolean;
  onLogout: () => void;
}) {
  const { locale } = useLanguage();

  const label =
    locale === "ar"
      ? isLoggingOut
        ? "جارٍ تسجيل الخروج..."
        : isAuthenticated
          ? "تسجيل الخروج"
          : "تسجيل الدخول"
      : isLoggingOut
        ? "Logging out..."
        : isAuthenticated
          ? "Logout"
          : "Login";

  const buttonClass = `group relative flex items-center justify-center overflow-hidden rounded-full border transition-all duration-500 ease-out disabled:cursor-not-allowed disabled:opacity-70 ${
    mobile
      ? "h-[46px] w-full gap-3 px-5"
      : "h-[34px] gap-2 px-4"
  } ${
    isLight
      ? "border-[#ee6c4d] bg-[#ee6c4d] text-white hover:border-[#d9573a] hover:bg-[#d9573a] hover:text-white hover:shadow-[0_8px_24px_rgba(217,87,58,0.30)]"
      : "border-[#ee6c4d] bg-[#ee6c4d] text-white hover:border-[#d9573a] hover:bg-[#d9573a] hover:text-white hover:shadow-[0_8px_24px_rgba(217,87,58,0.30)]"
  } ${
    locale === "ar" ? "flex-row-reverse" : "flex-row-reverse"
  }`;

  const icon = isLoggingOut ? (
    <LoaderCircle
      size={mobile ? 17 : 14}
      strokeWidth={1.5}
      className="relative z-10 animate-spin"
    />
  ) : isAuthenticated ? (
    <LogOut
      size={mobile ? 17 : 14}
      strokeWidth={1.5}
      className={`relative z-10 transition-transform duration-300 ${
        locale === "ar"
          ? "rotate-180 group-hover:-translate-x-[1px]"
          : "group-hover:translate-x-[1px]"
      }`}
    />
  ) : (
    <LogIn
      size={mobile ? 17 : 14}
      strokeWidth={1.5}
      className={`relative z-10 transition-transform duration-300 group-hover:translate-x-[1px] ${
        locale === "en" ? "rotate-180" : ""
      }`}
    />
  );

  if (!isAuthenticated) {
    return (
      <Link href="/login" className={buttonClass}>
        <span className="absolute inset-0 -translate-x-full bg-white/[0.12] transition-transform duration-500 group-hover:translate-x-full" />

        {icon}

        <span
          className={`relative z-10 font-medium uppercase tracking-[0.12em] ${
            mobile ? "text-[11px]" : "text-[12px]"
          }`}
        >
          {label}
        </span>
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onLogout}
      disabled={isLoggingOut}
      className={buttonClass}
    >
      <span className="absolute inset-0 -translate-x-full bg-white/[0.12] transition-transform duration-500 group-hover:translate-x-full" />

      {icon}

      <span
        className={`relative z-10 font-medium uppercase tracking-[0.12em] ${
          mobile ? "text-[11px]" : "text-[12px]"
        }`}
      >
        {label}
      </span>
    </button>
  );
}


/* =========================================================
   NAVBAR
   ========================================================= */

export default function Navbar() {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const isArabic = locale === "ar";
  
const router = useRouter();

const [isAuthenticated, setIsAuthenticated] = useState(false);
const [isLoggingOut, setIsLoggingOut] = useState(false);
const [isAccountDropdownOpen, setIsAccountDropdownOpen] = useState(false);


useEffect(() => {
  const syncAuthState = () => {
    setIsAuthenticated(
      Boolean(sessionStorage.getItem(TOKEN_KEY))
    );
  };

  syncAuthState();

  window.addEventListener(AUTH_EVENT, syncAuthState);
  window.addEventListener("storage", syncAuthState);

  return () => {
    window.removeEventListener(AUTH_EVENT, syncAuthState);
    window.removeEventListener("storage", syncAuthState);
  };
}, []);

const handleLogout = async () => {
  if (isLoggingOut) return;

  const token = sessionStorage.getItem(TOKEN_KEY);

  if (!token) {
    sessionStorage.removeItem(USER_KEY);
    setIsAuthenticated(false);
    notifyAuthChanged();
    router.push("/login");
    return;
  }

  setIsLoggingOut(true);

  try {
    const result = await logoutRequest(
      token,
      locale === "ar" ? "ar" : "en"
    );

    if (!result.ok) {

      if (result.status === 401 || result.status === 419) {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
        notifyAuthChanged();
        setIsAuthenticated(false);
        router.push("/login");
        return;
      }

      window.alert(
        locale === "ar"
          ? "تعذر تسجيل الخروج. حاولي مرة أخرى."
          : "Could not log out. Please try again."
      );

      return;
    }

    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);

    notifyAuthChanged();
    setIsAuthenticated(false);

    router.push("/login");
  } catch {
    window.alert(
      locale === "ar"
        ? "تعذر الاتصال بالخادم. حاولي مرة أخرى."
        : "Could not connect to the server. Please try again."
    );
  } finally {
    setIsLoggingOut(false);
  }
};


  const t = (key: NavbarTranslationKey) =>
    navbarTranslations[locale][key];

  const normalizedPathname =
    pathname?.replace(/\/$/, "") || "/";

  const isNavItemActive = (item: NavItem) => {
    // Direct link
    if (item.href) {
      if (item.href === "/") {
        return normalizedPathname === "/";
      }

      return (
        normalizedPathname === item.href ||
        normalizedPathname.startsWith(`${item.href}/`)
      );
    }

    // Dropdown parent
    if (item.dropdown) {
      return item.dropdown.some((dropdownItem) => {
        return (
          normalizedPathname === dropdownItem.href ||
          normalizedPathname.startsWith(`${dropdownItem.href}/`)
        );
      });
    }

    return false;
  };

  const isLightPage = lightNavbarPaths.some(
    (path) => normalizedPathname === path
  );

  const [isLightSection, setIsLightSection] =
    useState(false);

  const [isMenuOpen, setIsMenuOpen] =
    useState(false);

  const [openDropdown, setOpenDropdown] =
    useState<string | null>(null);

  const [isScrolled, setIsScrolled] =
    useState(false);

  const navRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLElement | null>(null); 

  /* =======================================================
     SCROLL STATE
     ======================================================= */

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );
    };
  }, []);

  /* =======================================================
     FOOTER OBSERVER
     ======================================================= */

  useEffect(() => {
    const footer = document.querySelector("footer");

    if (!footer) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsLightSection(entry.isIntersecting);
      },
      {
        threshold: 0.1,
      }
    );

    observer.observe(footer);

    return () => {
      observer.disconnect();
    };
  }, [pathname]);

  /* =======================================================
     NAVBAR THEME
     ======================================================= */

  const isLightNavbar =
    isLightPage ||
    (!isLightPage &&
      (isScrolled || isLightSection));

    /* =======================================================
    CHOOSE LOGO
     ======================================================= */

  // const logoSrc = isLightNavbar
  // ? isArabic
  //   ? "/images/Fujairah Photography Award-02-ar.png"
  //   : "/images/Fujairah Photography Award-02.png"
  // : isArabic
  //   ? "/images/fujphotoaward-logo-white-ar.svg"
  //   : "/images/fujphotoaward-logo-white.svg";

  const logoSrc = isLightNavbar
  ? isArabic
    ? "/images/Fujairah Photography Award-02-ar.png"
    : "/images/Fujairah Photography Award-02.png"
  : isArabic
    ? "/images/fujphotoaward-logo-white-ar.svg"
    : "/images/fujphotoaward-logo-white.svg";

  const mobileLogoSrc = isArabic
    ? "/images/fujphotoaward-logo-white-ar.svg"
    : "/images/fujphotoaward-logo-white.svg";

  /* =======================================================
     CLOSE DROPDOWN OUTSIDE / ESCAPE
     ======================================================= */


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target;

      if (!(target instanceof Node)) return;

      // Keep dropdowns open when clicking anywhere inside the navbar,
      // including the mobile menu.
      if (headerRef.current?.contains(target)) return;

      setOpenDropdown(null);
      setIsAccountDropdownOpen(false);
      setIsMenuOpen(false);
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;

      setOpenDropdown(null);
      setIsAccountDropdownOpen(false);
      setIsMenuOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);


  /* =======================================================
     DROPDOWN
     ======================================================= */

  const toggleDropdown = (label: string) => {
    setOpenDropdown((current) =>
      current === label ? null : label
    );
  };

  /* =======================================================
     CLOSE MENU
     ======================================================= */

  const closeMenu = () => {
    setIsMenuOpen(false);
    setOpenDropdown(null);
    setIsAccountDropdownOpen(false);
  };

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        isLightNavbar
          ? "border-b border-[#19154f]/10 shadow-[0_8px_35px_rgba(25,21,79,0.06)]"
          : ""
      }`}
    >
      {/* ===================================================
          TOP UTILITY BAR
          =================================================== */}

      {/* <div
        className={`hidden border-b transition-all duration-500 sm:block ${
          isLightNavbar
            ? "border-white/[0.07] bg-[#100d2f]"
            : "border-[#19154f]/[0.08] bg-[#f6f6f6] shadow-lg"
        }`}
      > */}
      <div
        className={`hidden transition-all duration-500 sm:block bg-[#ee6c4d]`}
      >
        <div className="mx-auto flex h-[40px] items-center justify-between px-6 sm:px-8 lg:px-10">
          <SocialLinks isLight={isLightNavbar} />

          <LanguageSwitch
            isLight={isLightNavbar}
          />
        </div>
      </div>

      {/* ===================================================
          MAIN NAVIGATION
          =================================================== */}

      <div
        className={`relative z-[60] w-full transition-all duration-500 ${
          isLightNavbar
            ? isLightPage
              ? "bg-[#f8f6f2]/95 backdrop-blur-xl"
              : "bg-white/[0.88] backdrop-blur-xl"
            : "bg-transparent"
        } max-md:!bg-[#ee6c4d] max-md:!backdrop-blur-none`}
      >
        <nav
          ref={navRef}
          className="relative mx-auto flex h-[68px] max-w-[1440px] items-center justify-between px-6 transition-all duration-500 sm:px-8 lg:px-10"
        >
          {/* =================================================
              LOGO
              ================================================= */}

          <Link
            href="/"
            onClick={(e) => {
              if (window.location.pathname === "/") {
                e.preventDefault();
                window.location.reload();
              }
            }}
            className="group relative z-[60] flex h-[58px] w-[225px] shrink-0 items-center"
          >
            {/* <Image
              src={logoSrc}
              alt="Fujairah Photography Award"
              width={180}
              height={180}
              priority
              className="absolute left-0 top-1/2 w-[225px] -translate-y-1/2"
            /> */}
            <Image
            src={logoSrc}
            alt="Fujairah Photography Award"
            width={180}
            height={180}
            priority
            className="absolute left-0 top-1/2 hidden w-[225px] -translate-y-1/2 lg:block"
          />

          <Image
            src={mobileLogoSrc}
            alt="Fujairah Photography Award"
            width={180}
            height={180}
            priority
            className="absolute left-0 top-1/2 block w-[225px] -translate-y-1/2 lg:hidden"
          />
          </Link>

          {/* =================================================
              DESKTOP NAVIGATION
              ================================================= */}

          <div className="hidden items-center lg:flex">
            {/* NAV LINKS */}
            <div className="flex items-center gap-5 xl:gap-6">
              {navItems.map((item) => {
                const hasDropdown =
                  Boolean(item.dropdown);

                const isOpen =
                  openDropdown === item.label;

                const isActive =
                  isNavItemActive(item);

                return (
                  <div
                    key={t(getNavTranslationKey(item.label))}
                    className="relative"
                  >
                    {hasDropdown ? (
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          toggleDropdown(item.label)
                        }
                        className={`group flex items-center gap-0 py-2 text-[12px] font-medium uppercase tracking-[0.08em] transition-colors duration-300 ${
                          isLightNavbar
                            ? isActive
                              ? "text-[#19154f]"
                              : "text-[#19154f]/90 hover:text-[#19154f]"
                            : isActive
                              ? "text-white"
                              : "text-white/90 hover:text-white"
                        }
                        ${isArabic ? "text-[14px]" : "text-[12px]"}
                        `}
                      >
                        <span className="relative whitespace-nowrap">
                          {t(getNavTranslationKey(item.label))}

                        <span
                          className={`absolute -bottom-1.5 left-0 h-px bg-[#ee6c4d] transition-all duration-300 ${
                            isActive || isOpen
                              ? "w-full"
                              : "w-0 group-hover:w-full"
                          }`}
                        />
                        </span>

                        <ChevronDown
                          isOpen={isOpen}
                        />
                      </button>
                    ) : (
                      <Link
                        href={item.href ?? "/"}
                        onClick={closeMenu}
                        className={`group relative block whitespace-nowrap py-2 text-[12px] font-medium uppercase tracking-[0.08em] transition-colors duration-300 ${
                          isLightNavbar
                            ? isActive
                              ? "text-[#19154f]"
                              : "text-[#19154f]/90 hover:text-[#19154f]"
                            : isActive
                              ? "text-white"
                              : "text-white/90 hover:text-white"
                        }
                        ${isArabic ? "text-[14px]" : "text-[12px]"}
                        `}
                      >
                        {t(getNavTranslationKey(item.label))}

                        <span
                          className={`absolute bottom-0 left-0 h-px bg-[#ee6c4d] transition-all duration-300 ${
                            isActive
                              ? "w-full"
                              : "w-0 group-hover:w-full"
                          }`}
                        />
                      </Link>
                    )}

                    {/* =========================================
                        DESKTOP SUBMENU
                        ========================================= */}

                    {hasDropdown && (
                      <div
                        className={`absolute ${
                          isArabic ? "right-0" : "left-0"
                        } top-full w-[210px] pt-4 transition-all duration-300 ${
                          isOpen
                            ? "visible translate-y-0 opacity-100"
                            : "pointer-events-none invisible -translate-y-2 opacity-0"
                        }`}
                      >
                        <div
                          className={`relative overflow-hidden rounded-[14px] border p-2 shadow-[0_24px_60px_rgba(8,8,12,0.18)] transition-colors duration-500 ${
                            isLightNavbar
                              ? "border-white/[0.08] bg-[#19154f]"
                              : "border-[#19154f]/10 bg-white"
                          }`}
                        >
                          {/* Coral signature line */}
                          <div className="absolute left-5 right-5 top-0 h-px bg-gradient-to-r from-transparent via-[#ee6c4d] to-transparent" />

                          <div className="relative">
                            {item.dropdown?.map(
                              (dropdownItem) => (
                                <Link
                                  key={
                                    t(getNavTranslationKey(dropdownItem.label))
                                  }
                                  href={
                                    dropdownItem.href
                                  }
                                  onClick={() =>
                                    setOpenDropdown(
                                      null
                                    )
                                  }
                                  className={`group relative flex items-center gap-2 rounded-[9px] p-2 text-[12px] font-medium tracking-[0.01em] transition-all duration-300 ${
                                    isLightNavbar
                                      ? "text-white/60 hover:bg-white/[0.06] hover:text-white"
                                      : "text-[#19154f]/65 hover:bg-[#19154f]/[0.035] hover:text-[#19154f]"
                                  }`}
                                >
                                  {/* Camera Focus Icon */}
                                  <span className="relative flex h-3 w-3 shrink-0 items-center justify-center">
                                    {/* Top Left */}
                                    <span
                                      className={`absolute left-0 top-0 h-[5px] w-[5px] border-l border-t transition-all duration-300 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px] group-hover:border-[#ee6c4d] ${
                                        isLightNavbar
                                          ? "border-white/30"
                                          : "border-[#19154f]/25"
                                      }`}
                                    />

                                    {/* Top Right */}
                                    <span
                                      className={`absolute right-0 top-0 h-[5px] w-[5px] border-r border-t transition-all duration-300 group-hover:translate-x-[1px] group-hover:-translate-y-[1px] group-hover:border-[#ee6c4d] ${
                                        isLightNavbar
                                          ? "border-white/30"
                                          : "border-[#19154f]/25"
                                      }`}
                                    />

                                    {/* Bottom Left */}
                                    <span
                                      className={`absolute bottom-0 left-0 h-[5px] w-[5px] border-b border-l transition-all duration-300 group-hover:-translate-x-[1px] group-hover:translate-y-[1px] group-hover:border-[#ee6c4d] ${
                                        isLightNavbar
                                          ? "border-white/30"
                                          : "border-[#19154f]/25"
                                      }`}
                                    />

                                    {/* Bottom Right */}
                                    <span
                                      className={`absolute bottom-0 right-0 h-[5px] w-[5px] border-b border-r transition-all duration-300 group-hover:translate-x-[1px] group-hover:translate-y-[1px] group-hover:border-[#ee6c4d] ${
                                        isLightNavbar
                                          ? "border-white/30"
                                          : "border-[#19154f]/25"
                                      }`}
                                    />

                                    {/* Center Dot */}
                                    <span
                                      className={`absolute left-1/2 top-1/2 h-[2px] w-[2px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300 group-hover:scale-150 group-hover:bg-[#ee6c4d] ${
                                        isLightNavbar
                                          ? "bg-white/40"
                                          : "bg-[#19154f]/35"
                                      }`}
                                    />
                                  </span>

                                  <span className="relative">
                                    {
                                      t(getNavTranslationKey(dropdownItem.label))
                                    }
                                  </span>
                                </Link>
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

          {/* LOGIN */}

            {/* AUTHENTICATED USER ACTIONS */}

            {/* ACCOUNT / LOGIN */}
            <div className="ms-5 border-s border-current/10 ps-5">
              {!isAuthenticated ? (
                <LoginButton
                  isLight={isLightNavbar}
                  isAuthenticated={false}
                  isLoggingOut={false}
                  onLogout={handleLogout}
                />
              ) : (
                <div className="relative">
                  <button
                    type="button"
                    aria-expanded={isAccountDropdownOpen}
                    aria-haspopup="menu"
                    onClick={() =>
                      setIsAccountDropdownOpen((current) => !current)
                    }
                    className="group relative flex h-[36px] items-center gap-2 overflow-hidden rounded-full border border-[#ee6c4d] bg-[#ee6c4d] px-3 text-white transition-all duration-500 ease-out hover:border-[#d9573a] hover:bg-[#d9573a] hover:shadow-[0_8px_24px_rgba(217,87,58,0.30)]"
                  >
                    {/* Hover Shine Effect */}
                    <span className="absolute inset-0 -translate-x-full bg-white/[0.12] transition-transform duration-500 group-hover:translate-x-full" />

                    <UserRound
                      size={15}
                      strokeWidth={1.7}
                      className="relative z-10 shrink-0"
                    />

                    <span
                      className={`relative z-10 whitespace-nowrap ${
                        isArabic ? "text-[13px]" : "text-[11px]"
                      } font-medium uppercase tracking-[0.08em]`}
                    >
                      {t("myAccount")}
                    </span>

                    <span
                      className={`relative z-10 transition-transform duration-300 ${
                        isAccountDropdownOpen ? "rotate-180" : ""
                      }`}
                    >
                      <ChevronDown isOpen={isAccountDropdownOpen} />
                    </span>
                  </button>
                  <div
                    role="menu"
                    className={`absolute end-0 top-full z-[80] w-[205px] pt-3 transition-all duration-200 ${
                      isAccountDropdownOpen
                        ? "visible translate-y-0 opacity-100"
                        : "pointer-events-none invisible -translate-y-2 opacity-0"
                    }`}
                  >
                    <div
                      className={`relative overflow-hidden rounded-xl border p-2 shadow-[0_18px_45px_rgba(8,8,12,0.16)] ${
                        isLightNavbar
                          ? "border-white/10 bg-[#19154f]"
                          : "border-[#19154f]/10 bg-white"
                      }`}
                    >
                      <span className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-[#ee6c4d] to-transparent" />

                      <Link
                        href="/dashboard"
                        role="menuitem"
                        onClick={() => setIsAccountDropdownOpen(false)}
                        className={`group flex items-center gap-3 rounded-lg px-3 py-3 text-[12px] transition-colors duration-200 ${
                          isLightNavbar
                            ? "text-white/75 hover:bg-white/[0.06] hover:text-[#ee6c4d]"
                            : "text-[#19154f]/75 hover:bg-[#ee6c4d]/[0.08] hover:text-[#ee6c4d]"
                        }
                        ${isArabic ? "text-[14px]" : "text-[12px]"}
                        `}
                      >
                        <LayoutDashboard
                          size={15}
                          strokeWidth={1.7}
                          className="shrink-0 text-[#ee6c4d]"
                        />
                        <span>{t("dashboard")}</span>
                      </Link>

                      <div
                        className={`mx-2 h-px ${
                          isLightNavbar ? "bg-white/[0.09]" : "bg-[#19154f]/[0.08]"
                        }`}
                      />

                      <button
                        type="button"
                        role="menuitem"
                        disabled={isLoggingOut}
                        onClick={() => {
                          setIsAccountDropdownOpen(false);
                          void handleLogout();
                        }}
                        className={`group flex w-full items-center gap-3 rounded-lg px-3 py-3 text-start text-[12px] transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                          isLightNavbar
                            ? "text-white/75 hover:bg-white/[0.06] hover:text-[#ee6c4d]"
                            : "text-[#19154f]/75 hover:bg-[#ee6c4d]/[0.08] hover:text-[#ee6c4d]"
                        }
                        ${isArabic ? "text-[14px]" : "text-[12px]"}`}
                      >
                        {isLoggingOut ? (
                          <LoaderCircle
                            size={15}
                            className="shrink-0 animate-spin text-[#ee6c4d]"
                          />
                        ) : (
                          <LogOut
                            size={15}
                            strokeWidth={1.7}
                            className="shrink-0 text-[#ee6c4d] ltr:scale-x-[-1]"
                          />
                        )}

                        <span>
                          {isLoggingOut
                            ? locale === "ar"
                              ? "جارٍ تسجيل الخروج..."
                              : "Logging out..."
                            : t("logout")}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>


          </div>

          {/* =============================================
              MOBILE TOP CONTROLS
              ============================================= */}

          <div
            className={`flex items-center justify-between md:hidden ${
              isLightNavbar
                ? "border-[#19154f]/10"
                : "border-white/10"
            }`}
          >
            <LanguageSwitch
              isLight={isLightNavbar}
              mobile
            />
          </div>

          {/* =================================================
              MOBILE MENU BUTTON
              ================================================= */}

          <button
            type="button"
            aria-label={
              isMenuOpen
                ? "Close menu"
                : "Open menu"
            }
            aria-expanded={isMenuOpen}
            onClick={() =>
              setIsMenuOpen((current) => !current)
            }
            className={`relative z-[60] flex h-11 w-11 items-center justify-center lg:hidden ${
              isLightNavbar
                ? "text-[#19154f]"
                : "text-white"
            }`}
          >
            <span className="relative block h-5 w-6">
              <span
                className={`absolute left-0 top-0 h-px w-6 bg-current transition-transform duration-300 ${
                  isMenuOpen
                    ? "translate-y-2.5 rotate-45"
                    : ""
                }`}
              />

              <span
                className={`absolute left-0 top-2.5 h-px w-6 bg-current transition-opacity duration-300 ${
                  isMenuOpen
                    ? "opacity-0"
                    : "opacity-100"
                }`}
              />

              <span
                className={`absolute left-0 top-5 h-px w-6 bg-current transition-transform duration-300 ${
                  isMenuOpen
                    ? "-translate-y-2.5 -rotate-45"
                    : ""
                }`}
              />
            </span>
          </button>
        </nav>
      </div>

      {/* ===================================================
          MOBILE MENU
          =================================================== */}

      <div
        // className={`fixed inset-0 z-[50] transition-all duration-500 lg:hidden ${
        //   isMenuOpen
        //     ? "visible opacity-100"
        //     : "pointer-events-none invisible opacity-0"
        // } ${
        //   isLightNavbar
        //     ? "bg-[#f8f6f2]"
        //     : "bg-[#19154f]"
        // }`}
        className={`fixed inset-0 z-[50] transition-all duration-500 lg:hidden ${
          isMenuOpen
            ? "visible opacity-100"
            : "pointer-events-none invisible opacity-0"
        } !bg-[#ee6c4d]`}
      >
        <div className="flex h-full flex-col overflow-y-auto px-6 pb-10 pt-[145px] sm:px-10">
          {/* =============================================
              MOBILE NAV ITEMS
              ============================================= */}

          <div className="flex flex-col">
            {navItems.map((item) => {
              const hasDropdown =
                Boolean(item.dropdown);

              const isActive =
                isNavItemActive(item);

              if (!hasDropdown) {
                return (
                  <Link
                    key={t(getNavTranslationKey(item.label))}
                    href={item.href ?? "/"}
                    onClick={closeMenu}
                    className={`group flex items-center justify-between border-b py-4 text-[22px] font-medium tracking-tight transition-colors duration-300 ${
                      isLightNavbar
                        ? isActive
                          ? "border-[#19154f]/10 text-[#19154f]"
                          : "border-[#19154f]/10 text-white "
                        : isActive
                          ? "border-white/10 text-[#ee6c4d]"
                          : "border-white/10 text-white hover:text-[#ee6c4d]"
                    }`}
                  >
                    <span>
                      {t(getNavTranslationKey(item.label))}
                    </span>

                    <span className="translate-x-[-8px] text-lg text-[#ee6c4d] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                      →
                    </span>
                  </Link>
                );
              }

              const isOpen =
                openDropdown === item.label;

              return (
                <div
                  key={t(getNavTranslationKey(item.label))}
                  className={`border-b ${
                    isLightNavbar
                      ? "border-[#19154f]/10"
                      : "border-white/10"
                  }`}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();

                      setOpenDropdown((current) =>
                        current === item.label
                          ? null
                          : item.label
                      );
                    }}
                    className={`flex w-full items-center justify-between py-4 text-left text-[22px] font-medium tracking-tight transition-colors duration-300 ${
                      isLightNavbar
                        ? isActive
                          ? "text-[#ee6c4d]"
                          : "text-[#19154f] hover:text-[#ee6c4d]"
                        : isActive
                          ? "text-[#19154f]"
                          : "text-white hover:text-[#ee6c4d]"
                    }`}
                  >
                    <span>
                      {t(getNavTranslationKey(item.label))}
                    </span>

                    <ChevronDown
                      isOpen={isOpen}
                    />
                  </button>

                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-400 ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div
                        className={`mx-1 mb-4 overflow-hidden rounded-[14px] border p-2 transition-colors duration-500 ${
                          isLightNavbar
                            ? "border-white/[0.08] bg-[#19154f]"
                            : "border-[#19154f]/10 bg-white"
                        }`}
                      >
                        {/* Coral signature line */}
                        <div className="relative">
                          <div className="absolute left-5 right-5 top-0 h-px bg-gradient-to-r from-transparent via-[#ee6c4d] to-transparent" />

                          {item.dropdown?.map(
                            (dropdownItem) => (
                              <Link
                                key={
                                  t(getNavTranslationKey(dropdownItem.label))
                                }
                                href={
                                  dropdownItem.href
                                }
                                onClick={closeMenu}
                                className={`group relative flex items-center gap-3 rounded-[9px] px-3 py-3 text-[14px] transition-all duration-300 ${
                                  isLightNavbar
                                    ? "text-white/60 hover:bg-white/[0.06] hover:text-white"
                                    : "text-[#19154f]/65 hover:bg-[#19154f]/[0.035] hover:text-[#19154f]"
                                }`}
                              >
                                <DropdownIcon
                                  light={
                                    isLightNavbar
                                  }
                                />

                                <span>
                                  {
                                    t(getNavTranslationKey(dropdownItem.label))
                                  }
                                </span>
                              </Link>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* =============================================
              MOBILE LOGIN
              ============================================= */}


              {/* MOBILE AUTHENTICATED USER ACTIONS */}

              {/* MOBILE ACCOUNT / LOGIN */}
              <div className="mt-8 flex flex-col gap-3">
                {!isAuthenticated ? (
                  <LoginButton
                    isLight={isLightNavbar}
                    mobile
                    isAuthenticated={false}
                    isLoggingOut={false}
                    onLogout={handleLogout}
                  />
                ) : (
                  <>
                    <button
                      type="button"
                      aria-expanded={isAccountDropdownOpen}
                      aria-haspopup="menu"
                      onClick={() =>
                        setIsAccountDropdownOpen((current) => !current)
                      }
                      className={`flex h-[46px] w-full items-center justify-center gap-3 rounded-full border transition-all duration-300 ${
                        isAccountDropdownOpen
                          ? "border-[#ee6c4d] bg-[#ee6c4d]/[0.07] text-[#ee6c4d]"
                          : isLightNavbar
                            ? "border-[#19154f]/15 text-[#19154f] hover:border-[#ee6c4d] hover:text-[#ee6c4d]"
                            : "border-white/20 text-white hover:border-[#ee6c4d] hover:text-[#ee6c4d]"
                      }`}
                    >
                      <UserRound size={17} strokeWidth={1.6} />

                      <span
                        className={`relative z-10 whitespace-nowrap ${
                          isArabic ? "text-[13px]" : "text-[11px]"
                        } font-medium uppercase tracking-[0.08em]`}
                      >
                        {t("myAccount")}
                      </span>

                      <span
                        className={`transition-transform duration-300 ${
                          isAccountDropdownOpen ? "rotate-180" : ""
                        }`}
                      >
                        <ChevronDown isOpen={isAccountDropdownOpen} />
                      </span>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ${
                        isAccountDropdownOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div
                          className={`overflow-hidden rounded-xl border p-2 ${
                            isLightNavbar
                              ? "border-[#19154f]/10 bg-white"
                              : "border-white/10 bg-white/[0.04]"
                          }`}
                        >
                          <Link
                            href="/dashboard"
                            onClick={closeMenu}
                            className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-colors duration-200 ${
                              isLightNavbar
                                ? "text-[#19154f]/80 hover:bg-[#ee6c4d]/[0.08] hover:text-[#ee6c4d]"
                                : "text-white/80 hover:bg-white/[0.06] hover:text-[#ee6c4d]"
                            }`}
                          >
                            <LayoutDashboard
                              size={17}
                              className="text-[#ee6c4d]"
                              strokeWidth={1.6}
                            />
                            {t("dashboard")}
                          </Link>

                          <div
                            className={`mx-2 h-px ${
                              isLightNavbar ? "bg-[#19154f]/[0.08]" : "bg-white/[0.09]"
                            }`}
                          />

                          <button
                            type="button"
                            disabled={isLoggingOut}
                            onClick={() => {
                              setIsAccountDropdownOpen(false);
                              void handleLogout();
                            }}
                            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-start text-sm transition-colors duration-200 disabled:opacity-60 ${
                              isLightNavbar
                                ? "text-[#19154f]/80 hover:bg-[#ee6c4d]/[0.08] hover:text-[#ee6c4d]"
                                : "text-white/80 hover:bg-white/[0.06] hover:text-[#ee6c4d]"
                            }`}
                          >
                            {isLoggingOut ? (
                              <LoaderCircle
                                size={17}
                                className="animate-spin text-[#ee6c4d]"
                              />
                            ) : (
                              <LogOut
                                size={17}
                                strokeWidth={1.6}
                                className="text-[#ee6c4d]"
                              />
                            )}

                            {isLoggingOut
                              ? locale === "ar"
                                ? "جارٍ تسجيل الخروج..."
                                : "Logging out..."
                              : t("logout")}
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>



          {/* =============================================
              MOBILE FOOTER LABEL
              ============================================= */}

          <div className="mt-auto pt-10">
            <span
              className={`block text-[9px] uppercase tracking-[0.25em] ${
                isLightNavbar
                  ? "text-[#19154f]/30"
                  : "text-white/30"
              }`}
            >
              Fujairah Photography Award
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}