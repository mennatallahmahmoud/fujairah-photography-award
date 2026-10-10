"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Copy,
  Mail,
  Share2,
} from "lucide-react";

import { getWorkshopById } from "./workshopsData";
import styles from "../EventDetailsPage.module.css";

interface WorkshopDetailsPageProps {
  workshopId: string;
}

type WorkshopWithDetails = NonNullable<
  ReturnType<typeof getWorkshopById>
> & {
  images?: string[];
  pdfUrl?: string;
};

export default function WorkshopDetailsPage({
  workshopId,
}: WorkshopDetailsPageProps) {
  const t = useTranslations("events.workshops.details");

  const workshop = getWorkshopById(
    workshopId
  ) as WorkshopWithDetails;

  const [activeImage, setActiveImage] = useState(0);
  const [copied, setCopied] = useState(false);

  /*
   * Use the workshop gallery when available.
   * Keep the existing data source unchanged.
   */
  const workshopImages =
    workshop?.images?.filter(Boolean).length
      ? workshop.images.filter(Boolean)
      : workshop
        ? [workshop.image]
        : [];

  if (!workshop) {
    return (
      <main className={styles.page}>
        <section className={styles.notFound}>
          <span>{t("notFoundLabel")}</span>

          <h1>
            {t("notFoundTitle")}
            <br />
            {t("notFoundDescription")}
          </h1>

          <Link href="/events/workshops">
            <span>{t("backToWorkshops")}</span>
          </Link>
        </section>
      </main>
    );
  }

  const currentImage =
    workshopImages[activeImage] ?? workshop.image;

  /* =========================================================
     SLIDER
     ========================================================= */

  const goToImage = (
    direction: "next" | "previous"
  ) => {
    if (workshopImages.length <= 1) return;

    setActiveImage((current) => {
      if (direction === "next") {
        return (current + 1) % workshopImages.length;
      }

      return (
        (current - 1 + workshopImages.length) %
        workshopImages.length
      );
    });
  };

  /* =========================================================
     SHARING
     ========================================================= */

  const getShareUrl = () => {
    if (typeof window === "undefined") {
      return "";
    }

    return window.location.href;
  };

  const copyWorkshopLink = async () => {
    const url = getShareUrl();

    if (!url) return;

    try {
      await navigator.clipboard.writeText(url);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      // Clipboard API may be unavailable.
    }
  };

  const shareWorkshop = async () => {
    const url = getShareUrl();

    if (!url) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: workshop.title,
          text: workshop.subtitle,
          url,
        });

        return;
      } catch {
        // User cancelled the native share sheet.
      }
    }

    await copyWorkshopLink();
  };

  const shareFacebook = () => {
    const url = getShareUrl();

    if (!url) return;

    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        url
      )}`,
      "_blank",
      "noopener,noreferrer,width=700,height=600"
    );
  };

  const shareX = () => {
    const url = getShareUrl();

    if (!url) return;

    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        workshop.title
      )}&url=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer,width=700,height=600"
    );
  };

  const shareWhatsApp = () => {
    const url = getShareUrl();

    if (!url) return;

    const message = `${workshop.title}\n${url}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const shareEmail = () => {
    const url = getShareUrl();

    if (!url) return;

    const subject = encodeURIComponent(
      `${t("emailSubject")}: ${workshop.title}`
    );

    const body = encodeURIComponent(
      `${t("emailBody")}\n\n${workshop.title}\n${url}`
    );

    window.location.href =
      `mailto:?subject=${subject}&body=${body}`;
  };

  const shareInstagram = async () => {
    await copyWorkshopLink();

    window.open(
      "https://www.instagram.com/",
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <main className={styles.page}>
      {/* =====================================================
          PAGE HEADER
          ===================================================== */}

      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t("eyebrow")}</span>
            </div>

            <h1>{t("pageTitle")}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t("home")}</Link>
              <span>/</span>

              <Link href="/events/workshops">
                {t("workshops")}
              </Link>

              <span>/</span>

              <span>{workshop.title}</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          WORKSHOP HERO
          ===================================================== */}

      <section className={styles.eventHero}>
        <div className={styles.heroInner}>
          {/* =================================================
              IMAGE SLIDER
              ================================================= */}

          <div className={styles.gallery}>
            <div className={styles.galleryMain}>
              <Image
                key={currentImage}
                src={currentImage}
                alt={workshop.title}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 52vw"
                className={styles.galleryImage}
              />

              <div className={styles.galleryShade} />

              {/* IMAGE COUNTER */}

              <div className={styles.galleryCounter}>
                <span>
                  {String(activeImage + 1).padStart(2, "0")}
                </span>

                <span>/</span>

                <span>
                  {String(workshopImages.length).padStart(
                    2,
                    "0"
                  )}
                </span>
              </div>

              {/* ARROWS */}

              {workshopImages.length > 1 && (
                <div className={styles.galleryArrows}>
                  <button
                    type="button"
                    onClick={() =>
                      goToImage("previous")
                    }
                    aria-label={t("previousImage")}
                  >
                    <ArrowLeft
                      size={18}
                      strokeWidth={1.3}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      goToImage("next")
                    }
                    aria-label={t("nextImage")}
                  >
                    <ArrowRight
                      size={18}
                      strokeWidth={1.3}
                    />
                  </button>
                </div>
              )}

              {/* BULLETS */}

              {workshopImages.length > 1 && (
                <div className={styles.galleryBullets}>
                  {workshopImages.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      className={`${styles.galleryBullet} ${
                        activeImage === index
                          ? styles.galleryBulletActive
                          : ""
                      }`}
                      onClick={() =>
                        setActiveImage(index)
                      }
                      aria-label={t("goToImage", {
                        number: index + 1,
                      })}
                      aria-current={
                        activeImage === index
                          ? "true"
                          : undefined
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* =================================================
              WORKSHOP CONTENT
              ================================================= */}

          <div className={styles.heroContent}>
            <h2>{workshop.title}</h2>

            <div className={styles.description}>
              <p>{workshop.description}</p>

              {workshop.details && (
                <p>{workshop.details}</p>
              )}
            </div>

            {/* =================================================
                DATES
                ================================================= */}

            <div className={styles.dates}>
              <div className={styles.dateItem}>
                <div className={styles.dateIcon}>
                  <CalendarDays
                    size={20}
                    strokeWidth={1.25}
                  />
                </div>

                <div>
                  <span>{t("startDate")}</span>

                  <strong>{workshop.startDate}</strong>
                </div>
              </div>

              <div className={styles.dateLine} />

              <div className={styles.dateItem}>
                <div className={styles.dateIcon}>
                  <CalendarDays
                    size={20}
                    strokeWidth={1.25}
                  />
                </div>

                <div>
                  <span>{t("endDate")}</span>

                  <strong>{workshop.endDate}</strong>
                </div>
              </div>
            </div>

            {/* =================================================
                ACTIONS
                ================================================= */}

            <div className={styles.actions}>
              {workshop.pdfUrl ? (
                <a
                  href={workshop.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.detailsButton}
                >
                  <span>{t("viewDetails")}</span>

                  <ArrowRight
                    size={15}
                    strokeWidth={1.3}
                  />
                </a>
              ) : (
                <button
                  type="button"
                  className={styles.detailsButton}
                >
                  <span>{t("viewDetails")}</span>

                  <ArrowRight
                    size={15}
                    strokeWidth={1.3}
                  />
                </button>
              )}

              {workshop.status === "upcoming" &&
                workshop.registrationOpen && (
                  <Link
                    href={`/events/workshops/${workshop.id}/participate`}
                    className={styles.mainButton}
                  >
                    <span className={styles.topKey} />

                    <span className={styles.text}>
                      {t("participate")}
                    </span>

                    <span className={styles.bottomKey1} />

                    <span className={styles.bottomKey2} />
                  </Link>
                )}
            </div>

            {/* =================================================
                SHARE
                ================================================= */}

            <div className={styles.share}>
              <span className={styles.shareLabel}>
                {t("shareLabel")}
              </span>

              <div className={styles.shareActions}>
                {/* FACEBOOK */}

                <button
                  type="button"
                  onClick={shareFacebook}
                  aria-label={t("shareFacebook")}
                  title={t("shareFacebook")}
                  className={styles.facebookButton}
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M14.5 8H17V4.5C16.57 4.43 15.09 4.3 13.37 4.3c-3.6 0-6.07 2.2-6.07 6.2V13H4v3.9h3.3V24h4.05v-7.1h3.36l.53-3.9h-3.89v-2.16c0-1.13.31-1.9 1.95-1.9Z"
                      fill="currentColor"
                    />
                  </svg>
                </button>

                {/* INSTAGRAM */}

                <button
                  type="button"
                  onClick={shareInstagram}
                  aria-label={t("shareInstagram")}
                  title={t("shareInstagram")}
                  className={styles.instagramButton}
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <rect
                      x="3"
                      y="3"
                      width="18"
                      height="18"
                      rx="5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />

                    <circle
                      cx="12"
                      cy="12"
                      r="4.1"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    />

                    <circle
                      cx="17.4"
                      cy="6.7"
                      r="1.15"
                      fill="currentColor"
                    />
                  </svg>
                </button>

                {/* X */}

                <button
                  type="button"
                  onClick={shareX}
                  aria-label={t("shareX")}
                  title={t("shareX")}
                  className={styles.xButton}
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 4h4.6l3.25 4.65L16.7 4H19l-5.05 5.75L19.5 20h-4.6l-3.55-5.08L6.8 20H4.5l5.25-5.98L5 4Zm3.1 1.8H6.95l7.98 12.4h1.15L8.1 5.8Z"
                      fill="currentColor"
                    />
                  </svg>
                </button>

                {/* EMAIL */}

                <button
                  type="button"
                  onClick={shareEmail}
                  aria-label={t("shareEmail")}
                  title={t("shareEmail")}
                >
                  <Mail
                    size={15}
                    strokeWidth={1.5}
                  />
                </button>

                {/* WHATSAPP */}

                <button
                  type="button"
                  onClick={shareWhatsApp}
                  aria-label={t("shareWhatsApp")}
                  title={t("shareWhatsApp")}
                  className={styles.whatsappButton}
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      d="M12 3.5a8.5 8.5 0 0 0-7.34 12.78L3.5 20.5l4.38-1.15A8.5 8.5 0 1 0 12 3.5Z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />

                    <path
                      d="M8.8 8.4c.2-.45.4-.46.73-.47h.47c.18 0 .38.07.47.35l.67 1.62c.08.2.06.37-.07.55l-.48.61c-.1.13-.2.22-.08.43.3.52.75 1.05 1.32 1.5.58.46 1.2.8 1.75 1 .22.08.35.04.47-.1l.58-.68c.13-.16.28-.19.48-.1l1.52.72c.22.1.34.17.39.3.05.14.03.78-.3 1.12-.33.34-1.15.55-1.62.46-.44-.08-1.01-.28-1.72-.62-.7-.34-1.3-.76-1.85-1.2-.55-.45-1.02-.94-1.42-1.43-.4-.49-.78-1.08-1.08-1.75-.3-.68-.4-1.23-.41-1.65-.01-.42.16-.86.28-1.14Z"
                      fill="currentColor"
                    />
                  </svg>
                </button>

                {/* GENERAL SHARE */}

                <button
                  type="button"
                  onClick={shareWorkshop}
                  aria-label={t("shareWorkshop")}
                  title={t("shareWorkshop")}
                  className={styles.generalShare}
                >
                  {copied ? (
                    <Check
                      size={15}
                      strokeWidth={1.6}
                    />
                  ) : (
                    <Share2
                      size={15}
                      strokeWidth={1.5}
                    />
                  )}
                </button>

                {/* COPY LINK */}

                <button
                  type="button"
                  onClick={copyWorkshopLink}
                  aria-label={
                    copied
                      ? t("linkCopied")
                      : t("copyLink")
                  }
                  title={
                    copied
                      ? t("linkCopied")
                      : t("copyLink")
                  }
                  className={styles.copyButton}
                >
                  {copied ? (
                    <Check
                      size={15}
                      strokeWidth={1.6}
                    />
                  ) : (
                    <Copy
                      size={15}
                      strokeWidth={1.5}
                    />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}