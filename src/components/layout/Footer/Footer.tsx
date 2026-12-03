
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Clock3,
  Eye,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  Users,
} from "lucide-react";

import styles from "./Footer.module.css";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getSettings,
  type SettingsData,
} from "@/services/site/settings";

function hasValue(value?: string | null) {
  return Boolean(
    value &&
      value.trim() &&
      value.trim() !== "0",
  );
}

function isValidUrl(value?: string | null) {
  if (!hasValue(value)) return false;

  try {
    new URL(value!);
    return true;
  } catch {
    return false;
  }
}

/* =========================================================
   SOCIAL ICONS
========================================================= */

const FacebookIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M13.5 8H16V4.5c-.4-.1-1.8-.2-3.4-.2-3.4 0-5.7 2.1-5.7 5.8v3.2H3v3.9h3.9V24h4.8v-6.8h3.6l.6-3.9h-4.2v-2.8c0-1.1.3-2.5 1.8-2.5Z" />
  </svg>
);

const InstagramIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="3"
      y="3"
      width="18"
      height="18"
      rx="5"
      stroke="currentColor"
      strokeWidth="1.7"
    />

    <circle
      cx="12"
      cy="12"
      r="4"
      stroke="currentColor"
      strokeWidth="1.7"
    />

    <circle
      cx="17.3"
      cy="6.8"
      r="1"
      fill="currentColor"
    />
  </svg>
);

const TwitterIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.2l-4.9-6.4L6.5 22H3.4l7.2-8.2L2.8 2h6.3l4.4 5.8L18.9 2Zm-1.1 17.9h1.7L8.2 4H6.4l11.4 15.9Z" />
  </svg>
);

const YoutubeIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.8V8.2l6.4 3.8-6.4 3.8Z" />
  </svg>
);

const LinkedinIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M5.1 3.2A2.1 2.1 0 1 1 5 7.4a2.1 2.1 0 0 1 .1-4.2ZM3.3 8.8h3.6V21H3.3V8.8Zm5.8 0h3.5v1.7h.1c.5-1 1.7-2 3.6-2 3.8 0 4.5 2.5 4.5 5.8V21h-3.6v-6c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1V21H9.1V8.8Z" />
  </svg>
);

const TiktokIcon = () => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M15.7 3c.4 1.9 1.5 3.4 3.3 4.1.6.2 1.3.4 2 .4v3.5a9.8 9.8 0 0 1-5.3-1.7v6.8a5.9 5.9 0 1 1-5.1-5.8v3.7a2.4 2.4 0 1 0 1.5 2.2V3h3.6Z" />
  </svg>
);

/* =========================================================
   FOOTER SKELETON
========================================================= */

function FooterSkeleton() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerGrid}>
          {/* BRAND */}
          <div className={styles.brandColumn}>
            <div className={styles.skeletonLogo} />

            <div className={styles.skeletonBrand}>
              <span />
              <span />
            </div>

            <div className={styles.skeletonStats}>
              <div className={styles.skeletonStat}>
                <span />
                <span />
              </div>

              <div className={styles.skeletonStat}>
                <span />
                <span />
              </div>

              <div className={styles.skeletonStat}>
                <span />
                <span />
              </div>
            </div>

            <div className={styles.skeletonMapSmall} />
          </div>

          {/* NAVIGATION */}
          <div className={styles.footerColumn}>
            <div className={styles.skeletonHeading} />

            <div className={styles.skeletonLinks}>
              {Array.from({ length: 14 }).map(
                (_, index) => (
                  <span key={index} />
                ),
              )}
            </div>
          </div>

          {/* CONTACT */}
          <div className={styles.footerColumn}>
            <div className={styles.skeletonHeading} />

            <div className={styles.skeletonContact}>
              {Array.from({ length: 6 }).map(
                (_, index) => (
                  <div key={index}>
                    <span />
                    <span />
                  </div>
                ),
              )}
            </div>

            <div className={styles.skeletonSocial}>
              {Array.from({ length: 6 }).map(
                (_, index) => (
                  <span key={index} />
                ),
              )}
            </div>
          </div>

          {/* MEDIA LOGO */}
          <div className={styles.footerColumn}>
            <div className={styles.skeletonHeading} />
            <div className={styles.skeletonMediaLogo} />
          </div>
        </div>

        <div className={styles.bottomLine}>
          <div className={styles.skeletonBottom} />
        </div>
      </div>
    </footer>
  );
}

/* =========================================================
   FOOTER
========================================================= */

export default function Footer() {
  const { locale } = useLanguage();

  const messages =
    locale === "ar" ? arMessages : enMessages;

  const t = messages.footer;

  const [settings, setSettings] =
    useState<SettingsData | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  /* =======================================================
     LOAD SETTINGS
  ======================================================== */

  useEffect(() => {
    let isMounted = true;

    async function loadSettings() {
      try {
        setIsLoading(true);
        setError(null);

        const data = await getSettings(locale);

        if (!isMounted) return;

        setSettings(data);
      } catch (err) {
        if (!isMounted) return;

        console.error(
          "Failed to load footer settings:",
          err,
        );

        setError(t.error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadSettings();

    return () => {
      isMounted = false;
    };
  }, [locale, t.error]);

  if (isLoading) {
    return <FooterSkeleton />;
  }

  if (error || !settings) {
    return null;
  }

  /* =======================================================
     API VALUES
  ======================================================== */

  const footerLogo =
    settings.dark_logo || settings.logo;

  const whatsappNumber =
    settings.whats_no?.replace(/\D/g, "");

  const phoneNumber =
    settings.phone?.replace(/[^\d+]/g, "");

  const phone2Number =
    settings.phone2?.replace(/[^\d+]/g, "");

  const locationParts = [
    settings.location,
    settings.location1,
    settings.location2,
  ].filter(hasValue);

  const location =
    locationParts.length > 0
      ? locationParts.join(" · ")
      : null;

  const mapMarkup =
    settings?.google_map_url || settings?.map || null
    
  /* =======================================================
     FOOTER LINKS
  ======================================================== */

  const footerLinks = [
    {
      label: t.links.home,
      href: "/",
    },
    {
      label: t.links.aboutUs,
      href: "/about2",
    },
    {
      label: t.links.leadershipMessage,
      href: "/about/leadership",
    },
    // {
    //   label: t.links.awardTimeline,
    //   href: "/award/timeline",
    // },
    {
      label: t.links.awardCategories,
      href: "/award/categories",
    },
    {
      label: t.links.jury,
      href: "/jury",
    },
    {
      label: t.links.workshops,
      href: "/events/workshops",
    },
    // {
    //   label: t.links.rounds,
    //   href: "/events/rounds",
    // },
    {
      label: t.links.news,
      href: "/media/news",
    },
    {
      label: t.links.photoGallery,
      href: "/media/photo-gallery",
    },
    {
      label: t.links.videoGallery,
      href: "/media/video-gallery",
    },
    // {
    //   label: t.links.sponsors,
    //   href: "/sponsors",
    // },
    {
      label: t.links.contactUs,
      href: "/contact",
    },
    {
      label: t.links.privacyPolicy,
      href: "/privacy-policy",
    },
  ];

  /* =======================================================
     SPLIT LINKS INTO TWO COLUMNS
  ======================================================== */

  const firstColumnLinks = footerLinks.slice(0, 6);
  const secondColumnLinks = footerLinks.slice(6);

  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerGrid}>
          {/* =================================================
              BRAND
          ================================================== */}

          <div className={styles.brandColumn}>
            {hasValue(footerLogo) && (
              <Link
                href="/"
                className={styles.logoLink}
                aria-label={settings.site_name}
              >
                <Image
                  src={footerLogo!}
                  alt={settings.site_name}
                  width={220}
                  height={70}
                  className={styles.logo}
                />
              </Link>
            )}

            {/* =================================================
                MAP
            ================================================== */}

            {/* {hasValue(mapMarkup) && (
              <div className={styles.mapCard}>
                <div className={styles.mapCardHeader}>
                  {t.findUs}
                </div>

                <div
                  className={styles.map}
                  dangerouslySetInnerHTML={{
                    __html: mapMarkup!,
                  }}
                />
              </div>
            )} */}
            <div className={styles.socialSection}>
              {/* <span className={styles.socialTitle}>
                {t.followAward}
              </span> */}

              <div className={styles.socialLinks}>
                {isValidUrl(settings.social?.facebook) && (
                  <Link
                    href={settings.social.facebook!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="Facebook"
                  >
                    <FacebookIcon />
                  </Link>
                )}

                {isValidUrl(settings.social?.instagram) && (
                  <Link
                    href={settings.social.instagram!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="Instagram"
                  >
                    <InstagramIcon />
                  </Link>
                )}

                {isValidUrl(settings.social?.twitter) && (
                  <Link
                    href={settings.social.twitter!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="X"
                  >
                    <TwitterIcon />
                  </Link>
                )}

                {/* {isValidUrl(settings.social?.youtube) && (
                  <Link
                    href={settings.social.youtube!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="YouTube"
                  >
                    <YoutubeIcon />
                  </Link>
                )} */}

                {isValidUrl(settings.social?.linkedin) && (
                  <Link
                    href={settings.social.linkedin!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="LinkedIn"
                  >
                    <LinkedinIcon />
                  </Link>
                )}

                {isValidUrl(settings.social?.tiktok) && (
                  <Link
                    href={settings.social.tiktok!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="TikTok"
                  >
                    <TiktokIcon />
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* =================================================
              NAVIGATION
          ================================================== */}

          <div className={styles.footerColumn}>
            <h3 className={styles.columnTitle}>
              {t.explore}
            </h3>

            <nav className={styles.footerLinks}>
              <div className={styles.footerLinksColumn}>
                {firstColumnLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={styles.footerLink}
                  >
                    <span>{link.label}</span>
                  </Link>
                ))}
              </div>

              <div className={styles.footerLinksColumn}>
                {secondColumnLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={styles.footerLink}
                  >
                    <span>{link.label}</span>
                  </Link>
                ))}
              </div>
            </nav>
          </div>

          {/* =================================================
              CONTACT
          ================================================== */}

          <div className={styles.footerColumn}>
            <h3 className={styles.columnTitle}>
              {t.quickContact}
            </h3>

            <div className={styles.contactList}>
              {hasValue(settings.phone) && (
                <Link
                  href={`tel:${phoneNumber}`}
                  className={styles.contactItem}
                >
                  <span className={styles.contactIcon}>
                    <Phone
                      size={16}
                      strokeWidth={1.5}
                    />
                  </span>

                  <span className={styles.contactContent}>
                    <span className={styles.contactLabel}>
                      {t.phone}
                    </span>

                    <span className={styles.contactValue}>
                      {settings.phone}
                    </span>
                  </span>
                </Link>
              )}

              {hasValue(settings.phone2) && (
                <Link
                  href={`tel:${phone2Number}`}
                  className={styles.contactItem}
                >
                  <span className={styles.contactIcon}>
                    <Phone
                      size={16}
                      strokeWidth={1.5}
                    />
                  </span>

                  <span className={styles.contactContent}>
                    <span className={styles.contactLabel}>
                      {t.phone2}
                    </span>

                    <span className={styles.contactValue}>
                      {settings.phone2}
                    </span>
                  </span>
                </Link>
              )}

              {hasValue(settings.whats_no) &&
                whatsappNumber && (
                  <Link
                    href={`https://wa.me/${whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.contactItem}
                  >
                    <span className={styles.contactIcon}>
                      <MessageCircle
                        size={16}
                        strokeWidth={1.5}
                      />
                    </span>

                    <span className={styles.contactContent}>
                      <span className={styles.contactLabel}>
                        {t.whatsapp}
                      </span>

                      <span className={styles.contactValue}>
                        {settings.whats_no}
                      </span>
                    </span>
                  </Link>
                )}

              {hasValue(settings.email) && (
                <Link
                  href={`mailto:${settings.email}`}
                  className={styles.contactItem}
                >
                  <span className={styles.contactIcon}>
                    <Mail
                      size={16}
                      strokeWidth={1.5}
                    />
                  </span>

                  <span className={styles.contactContent}>
                    <span className={styles.contactLabel}>
                      {t.email}
                    </span>

                    <span className={styles.contactValue}>
                      {settings.email}
                    </span>
                  </span>
                </Link>
              )}

              {hasValue(settings.working_hours) && (
                <div className={styles.contactItem}>
                  <span className={styles.contactIcon}>
                    <Clock3
                      size={16}
                      strokeWidth={1.5}
                    />
                  </span>

                  <span className={styles.contactContent}>
                    <span className={styles.contactLabel}>
                      {t.workingHours}
                    </span>

                    <span className={styles.contactValue}>
                      {settings.working_hours}
                    </span>
                  </span>
                </div>
              )}

              {location && (
                <div className={styles.contactItem}>
                  <span className={styles.contactIcon}>
                    <MapPin
                      size={16}
                      strokeWidth={1.5}
                    />
                  </span>

                  <span className={styles.contactContent}>
                    <span className={styles.contactLabel}>
                      {t.location}
                    </span>

                    <span className={styles.contactValue}>
                      {location}
                    </span>
                  </span>
                </div>
              )}

              {/* {hasValue(settings.fax) && (
                <div className={styles.contactItem}>
                  <span className={styles.contactIcon}>
                    <Phone
                      size={16}
                      strokeWidth={1.5}
                    />
                  </span>

                  <span className={styles.contactContent}>
                    <span className={styles.contactLabel}>
                      {t.fax}
                    </span>

                    <span className={styles.contactValue}>
                      {settings.fax}
                    </span>
                  </span>
                </div>
              )} */}
            </div>

            {/* =================================================
                SOCIAL
            ================================================== */}

            {/* <div className={styles.socialSection}>
              <span className={styles.socialTitle}>
                {t.followAward}
              </span>

              <div className={styles.socialLinks}>
                {isValidUrl(settings.social?.facebook) && (
                  <Link
                    href={settings.social.facebook!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="Facebook"
                  >
                    <FacebookIcon />
                  </Link>
                )}

                {isValidUrl(settings.social?.instagram) && (
                  <Link
                    href={settings.social.instagram!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="Instagram"
                  >
                    <InstagramIcon />
                  </Link>
                )}

                {isValidUrl(settings.social?.twitter) && (
                  <Link
                    href={settings.social.twitter!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="X"
                  >
                    <TwitterIcon />
                  </Link>
                )}

                {isValidUrl(settings.social?.youtube) && (
                  <Link
                    href={settings.social.youtube!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="YouTube"
                  >
                    <YoutubeIcon />
                  </Link>
                )}

                {isValidUrl(settings.social?.linkedin) && (
                  <Link
                    href={settings.social.linkedin!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="LinkedIn"
                  >
                    <LinkedinIcon />
                  </Link>
                )}

                {isValidUrl(settings.social?.tiktok) && (
                  <Link
                    href={settings.social.tiktok!}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.socialLink}
                    aria-label="TikTok"
                  >
                    <TiktokIcon />
                  </Link>
                )}
              </div>
            </div> */}
          </div>

          {/* =================================================
              MEDIA LOGO
          ================================================== */}

          <div className={styles.mediaColumn}>
            <Image
              src="/images/media.webp"
              alt="Media Logo"
              width={180}
              height={100}
              className={styles.mediaLogo}
            />
          </div>
        </div>

        {/* =====================================================
            BOTTOM
        ====================================================== */}

        <div className={styles.bottomLine}>
          <span>
            © 2017 - {new Date().getFullYear()}{" "}
            {settings.site_name}.{" "}
            {t.allRightsReserved}
          </span>

          <span className={styles.poweredBy}>
            Powered by
            <Link
              href="https://smartv-demo.com"
              target="_blank"
              rel="noreferrer"
            >
              <Image src="/images/sv-logo.png" alt="Smart Vision Logo" width={80} height={40}/>
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
