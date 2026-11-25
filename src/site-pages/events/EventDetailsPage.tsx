
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Copy,
  Mail,
  MapPin,
  Share2,
} from "lucide-react";

import {
  getEventById,
  type EventItem,
  type EventType,
} from "@/services/site/events";

import { BASE_URL } from "@/services/api";
import styles from "./EventDetailsPage.module.css";

interface EventDetailsPageProps {
  eventId: string;
  type: EventType;
}

function getImageUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `${BASE_URL.replace(/\/+$/, "")}/${url.replace(/^\/+/, "")}`;
}

function formatDate(
  date: string | null,
  locale: string
): string | null {
  if (!date) return null;

  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat(locale === "ar" ? "ar" : "en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsedDate);
}

function getTodayDateOnly(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDateOnly(value: string | null): string | null {
  if (!value) return null;

  const match = value
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})(?:$|[T\s])/);

  if (!match) return null;

  const [, year, month, day] = match;

  const parsed = new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  );

  if (
    parsed.getFullYear() !== Number(year) ||
    parsed.getMonth() !== Number(month) - 1 ||
    parsed.getDate() !== Number(day)
  ) {
    return null;
  }

  return `${year}-${month}-${day}`;
}

export default function EventDetailsPage({
  eventId,
  type,
}: EventDetailsPageProps) {
  const locale = useLocale();
  const isArabic = locale === "ar";

  const t = useTranslations(
    type === "workshop"
      ? "events.workshops.details"
      : "events.rounds.details"
  );

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadEvent() {
      setLoading(true);
      setLoadError(false);
      setEvent(null);
      setActiveImage(0);

      try {
        const result = await getEventById(
          isArabic ? "ar" : "en",
          eventId,
          type
        );

        if (!cancelled) {
          setEvent(result);
        }
      } catch (error) {
        console.error("Failed to load event details:", error);

        if (!cancelled) {
          setLoadError(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadEvent();

    return () => {
      cancelled = true;
    };
  }, [eventId, type, isArabic]);

  const eventImages = (event?.images ?? []).filter(Boolean);
  const currentImage = eventImages[activeImage];

  const dateFrom = formatDate(event?.dateFrom ?? null, locale);
  const dateTo = formatDate(event?.dateTo ?? null, locale);

  // Show registration only when the start date is in the future.
  // If the date is missing or invalid, keep the button hidden.
  const eventStartDate = getDateOnly(event?.dateFrom ?? null);

  const showParticipateButton =
    eventStartDate !== null &&
    eventStartDate > getTodayDateOnly();

  const backUrl =
    type === "workshop" ? "/events/workshops" : "/events/rounds";

  const participateUrl =
    type === "workshop"
      ? `/events/workshops/participate/?id=${encodeURIComponent(eventId)}`
      : `/events/rounds/participate/?id=${encodeURIComponent(eventId)}`;

  const shareLabel =
    type === "workshop" ? t("shareWorkshop") : t("shareTour");

  const goToImage = (direction: "next" | "previous") => {
    if (eventImages.length <= 1) return;

    setActiveImage((current) => {
      if (direction === "next") {
        return (current + 1) % eventImages.length;
      }

      return (current - 1 + eventImages.length) % eventImages.length;
    });
  };

  /* =========================================================
     SHARING
     ========================================================= */

  const getShareUrl = () => {
    if (typeof window === "undefined") return "";
    return window.location.href;
  };

  const copyEventLink = async () => {
    const url = getShareUrl();
    if (!url) return;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch (error) {
      console.error("Failed to copy event link:", error);
    }
  };

  const shareEvent = async () => {
    const url = getShareUrl();
    if (!url || !event) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: event.title,
          url,
        });

        return;
      } catch (error) {
        if (
          error instanceof Error &&
          error.name === "AbortError"
        ) {
          return;
        }
      }
    }

    await copyEventLink();
  };

  const shareFacebook = () => {
    const url = getShareUrl();
    if (!url) return;

    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer,width=700,height=600"
    );
  };

  const shareX = () => {
    const url = getShareUrl();
    if (!url || !event) return;

    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        event.title
      )}&url=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer,width=700,height=600"
    );
  };

  const shareWhatsApp = () => {
    const url = getShareUrl();
    if (!url || !event) return;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(
        `${event.title}\n${url}`
      )}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const shareEmail = () => {
    const url = getShareUrl();
    if (!url || !event) return;

    const subject = encodeURIComponent(
      `${t("emailSubject")}: ${event.title}`
    );

    const body = encodeURIComponent(
      `${t("emailBody")}\n\n${event.title}\n${url}`
    );

    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const shareInstagram = async () => {
    await copyEventLink();

    window.open(
      "https://www.instagram.com/",
      "_blank",
      "noopener,noreferrer"
    );
  };

  /* =========================================================
     LOADING SKELETON
     ========================================================= */

  if (loading) {
    return (
      <main
        className={styles.page}
        dir={isArabic ? "rtl" : "ltr"}
        aria-busy="true"
      >
        <section className={styles.pageHeader}>
          <div className={styles.headerPattern} />

          <div className={styles.headerInner}>
            <div className={styles.headerContent}>
              {/* <div className={styles.eyebrow}>
                <span className={styles.eyebrowLine} />
                <span className={styles.skeletonText} />
              </div> */}

              <div
                className={`${styles.skeleton} ${styles.skeletonHeader}`}
              />

              <div
                className={`${styles.skeleton} ${styles.skeletonBreadcrumb}`}
              />
            </div>
          </div>
        </section>

        <section className={styles.eventHero}>
          <div className={styles.heroInner}>
            <div className={styles.gallery}>
              <div
                className={`${styles.skeleton} ${styles.skeletonGallery}`}
              />
            </div>

            <div className={styles.heroContent}>
              <div
                className={`${styles.skeleton} ${styles.skeletonTitle}`}
              />

              <div className={styles.skeletonDescription}>
                <div className={styles.skeleton} />
                <div className={styles.skeleton} />
                <div className={styles.skeleton} />
                <div className={styles.skeleton} />
              </div>

              <div className={styles.skeletonDates}>
                {[0, 1, 2].map((item) => (
                  <div
                    className={styles.skeletonDateItem}
                    key={item}
                  >
                    <div
                      className={`${styles.skeleton} ${styles.skeletonDateIcon}`}
                    />

                    <div className={styles.skeletonDateText}>
                      <div
                        className={`${styles.skeleton} ${styles.skeletonLabel}`}
                      />

                      <div
                        className={`${styles.skeleton} ${styles.skeletonValue}`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className={styles.skeletonShare}>
                <div
                  className={`${styles.skeleton} ${styles.skeletonShareLabel}`}
                />

                <div className={styles.skeletonShareActions}>
                  {[0, 1, 2, 3, 4, 5, 6].map((item) => (
                    <div
                      className={`${styles.skeleton} ${styles.skeletonShareButton}`}
                      key={item}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  /* =========================================================
     ERROR / NOT FOUND
     ========================================================= */

  if (loadError || !event) {
    return (
      <main
        className={styles.page}
        dir={isArabic ? "rtl" : "ltr"}
      >
        <section className={styles.notFound}>
          <span>{t("notFoundLabel")}</span>

          <h1>
            {t("notFoundTitle")}
            <br />
            {t("notFoundDescription")}
          </h1>

          <Link href={backUrl}>
            <span>
              {type === "workshop"
                ? t("backToWorkshops")
                : t("backToRounds")}
            </span>
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main
      className={styles.page}
      dir={isArabic ? "rtl" : "ltr"}
    >
      {/* PAGE HEADER */}

      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            {/* <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t("eyebrow")}</span>
            </div> */}

            <h1>{t("pageTitle")}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t("home")}</Link>
              <span>/</span>

              <Link href={backUrl}>
                {type === "workshop"
                  ? t("workshops")
                  : t("rounds")}
              </Link>

              <span>/</span>
              <span>{event.title}</span>
            </div>
          </div>
        </div>
      </section>

      {/* EVENT HERO */}

      <section className={styles.eventHero}>
        <div className={styles.heroInner}>
          {/* IMAGE SLIDER */}

          <div className={styles.gallery}>
            <div className={styles.galleryMain}>
              {currentImage ? (
                <Image
                  key={currentImage}
                  src={getImageUrl(currentImage)}
                  alt={event.title}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 900px) 100vw, 52vw"
                  className={styles.galleryImage}
                />
              ) : (
                <div
                  className={styles.galleryImage}
                  role="img"
                  aria-label={t("noImages")}
                />
              )}

              <div className={styles.galleryShade} />

              <div className={styles.galleryCounter}>
                <span>
                  {String(
                    eventImages.length ? activeImage + 1 : 0
                  ).padStart(2, "0")}
                </span>

                <span>/</span>

                <span>
                  {String(eventImages.length).padStart(2, "0")}
                </span>
              </div>

              {eventImages.length > 1 && (
                <div className={styles.galleryArrows}>
                  <button
                    type="button"
                    onClick={() => goToImage("previous")}
                    aria-label={t("previousImage")}
                  >
                    {isArabic ? (
                      <ArrowRight size={18} strokeWidth={1.3} />
                    ) : (
                      <ArrowLeft size={18} strokeWidth={1.3} />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => goToImage("next")}
                    aria-label={t("nextImage")}
                  >
                    {isArabic ? (
                      <ArrowLeft size={18} strokeWidth={1.3} />
                    ) : (
                      <ArrowRight size={18} strokeWidth={1.3} />
                    )}
                  </button>
                </div>
              )}

              {eventImages.length > 1 && (
                <div className={styles.galleryBullets}>
                  {eventImages.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      className={`${styles.galleryBullet} ${
                        activeImage === index
                          ? styles.galleryBulletActive
                          : ""
                      }`}
                      onClick={() => setActiveImage(index)}
                      aria-label={t("goToImage", {
                        number: index + 1,
                      })}
                      aria-current={
                        activeImage === index ? "true" : undefined
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* EVENT CONTENT */}

          <div className={styles.heroContent}>
            <h2>{event.title}</h2>

            {event.details && (
              <div
                className={styles.description}
                dangerouslySetInnerHTML={{
                  __html: event.details,
                }}
              />
            )}

            {/* DATE / TIME / LOCATION */}

            <div
              className={styles.dates}
              dir={isArabic ? "rtl" : "ltr"}
            >
              {type === "workshop" ? (
                <>
                  {dateFrom && (
                    <div className={styles.dateItem}>
                      <div className={styles.dateIcon}>
                        <CalendarDays
                          size={20}
                          strokeWidth={1.25}
                        />
                      </div>

                      <div>
                        <span>{t("startDate")}</span>
                        <strong>{dateFrom}</strong>
                      </div>
                    </div>
                  )}

                  {dateFrom && dateTo && (
                    <div className={styles.dateLine} />
                  )}

                  {dateTo && (
                    <div className={styles.dateItem}>
                      <div className={styles.dateIcon}>
                        <CalendarDays
                          size={20}
                          strokeWidth={1.25}
                        />
                      </div>

                      <div>
                        <span>{t("endDate")}</span>
                        <strong>{dateTo}</strong>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {dateFrom && (
                    <div className={styles.dateItem}>
                      <div className={styles.dateIcon}>
                        <CalendarDays
                          size={20}
                          strokeWidth={1.25}
                        />
                      </div>

                      <div>
                        <span>{t("date")}</span>
                        <strong>{dateFrom}</strong>
                      </div>
                    </div>
                  )}

                  {dateFrom && event.eventTime && (
                    <div className={styles.dateLine} />
                  )}

                  {event.eventTime && (
                    <div className={styles.dateItem}>
                      <div className={styles.dateIcon}>
                        <CalendarDays
                          size={20}
                          strokeWidth={1.25}
                        />
                      </div>

                      <div>
                        <span>{t("time")}</span>
                        <strong dir="ltr">{event.eventTime}</strong>
                      </div>
                    </div>
                  )}

                  {(dateFrom || event.eventTime) && event.place && (
                    <div className={styles.dateLine} />
                  )}

                  {event.place && (
                    <div className={styles.dateItem}>
                      <div className={styles.dateIcon}>
                        <MapPin
                          size={20}
                          strokeWidth={1.25}
                        />
                      </div>

                      <div>
                        <span>{t("location")}</span>
                        <strong>{event.place}</strong>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* PARTICIPATE */}

            {showParticipateButton && (
              <div className={styles.actions}>
                {event.closed ? (
                  <button
                    type="button"
                    className={`${styles.mainButton} ${styles.mainButtonDisabled}`}
                    disabled
                  >
                    <span className={styles.text}>
                      {t("participate")}
                    </span>

                    <span className={styles.topKey} />
                    <span className={styles.bottomKey1} />
                    <span className={styles.bottomKey2} />
                  </button>
                ) : (
                  <Link
                    href={participateUrl}
                    className={styles.mainButton}
                  >
                    <span className={styles.text}>
                      {t("participate")}
                    </span>

                    <span className={styles.topKey} />
                    <span className={styles.bottomKey1} />
                    <span className={styles.bottomKey2} />
                  </Link>
                )}

                {event.closed && (
                  <span className={styles.closedMessage}>
                    {t("registrationClosed")}
                  </span>
                )}
              </div>
            )}

            {/* SHARE */}

            <div className={styles.share}>
              <span className={styles.shareLabel}>
                {t("shareLabel")}
              </span>

              <div className={styles.shareActions}>
                <button
                  type="button"
                  onClick={shareFacebook}
                  aria-label={t("shareFacebook")}
                  title={t("shareFacebook")}
                  className={styles.facebookButton}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M14.5 8H17V4.5C16.57 4.43 15.09 4.3 13.37 4.3c-3.6 0-6.07 2.2-6.07 6.2V13H4v3.9h3.3V24h4.05v-7.1h3.36l.53-3.9h-3.89v-2.16c0-1.13.31-1.9 1.95-1.9Z"
                      fill="currentColor"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={shareInstagram}
                  aria-label={t("shareInstagram")}
                  title={t("shareInstagram")}
                  className={styles.instagramButton}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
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

                <button
                  type="button"
                  onClick={shareX}
                  aria-label={t("shareX")}
                  title={t("shareX")}
                  className={styles.xButton}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      d="M5 4h4.6l3.25 4.65L16.7 4H19l-5.05 5.75L19.5 20h-4.6l-3.55-5.08L6.8 20H4.5l5.25-5.98L5 4Zm3.1 1.8H6.95l7.98 12.4h1.15L8.1 5.8Z"
                      fill="currentColor"
                    />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={shareEmail}
                  aria-label={t("shareEmail")}
                  title={t("shareEmail")}
                >
                  <Mail size={15} strokeWidth={1.5} />
                </button>

                <button
                  type="button"
                  onClick={shareWhatsApp}
                  aria-label={t("shareWhatsApp")}
                  title={t("shareWhatsApp")}
                  className={styles.whatsappButton}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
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

                <button
                  type="button"
                  onClick={shareEvent}
                  aria-label={shareLabel}
                  title={shareLabel}
                  className={styles.generalShare}
                >
                  {copied ? (
                    <Check size={15} strokeWidth={1.6} />
                  ) : (
                    <Share2 size={15} strokeWidth={1.5} />
                  )}
                </button>

                <button
                  type="button"
                  onClick={copyEventLink}
                  aria-label={copied ? t("linkCopied") : t("copyLink")}
                  title={copied ? t("linkCopied") : t("copyLink")}
                  className={styles.copyButton}
                >
                  {copied ? (
                    <Check size={15} strokeWidth={1.6} />
                  ) : (
                    <Copy size={15} strokeWidth={1.5} />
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
