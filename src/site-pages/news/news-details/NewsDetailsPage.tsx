
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Check,
  Copy,
  Mail,
  Share2,
} from "lucide-react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import { getNewsById, type NewsDetails } from "@/services/news";

import styles from "./NewsDetailsPage.module.css";

interface NewsDetailsPageProps {
  newsId: string;
}

export default function NewsDetailsPage({
  newsId,
}: NewsDetailsPageProps) {
  const { locale } = useLanguage();
  const messages = locale === "ar" ? arMessages : enMessages;
  const t = messages.newsDetails;

  const [news, setNews] = useState<NewsDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadNews() {
      setIsLoading(true);
      setError(false);
      setNews(null);

      if (!newsId.trim()) {
        setIsLoading(false);
        return;
      }

      try {
        const result = await getNewsById(newsId, locale);

        if (active) {
          setNews(result ?? null);
        }
      } catch {
        if (active) {
          setError(true);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadNews();

    return () => {
      active = false;
    };
  }, [newsId, locale, retryKey]);

  const getShareUrl = () => {
    if (typeof window === "undefined") return "";
    return window.location.href;
  };

  const copyNewsLink = async () => {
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

  const shareNews = async () => {
    const url = getShareUrl();
    if (!url || !news) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: news.title,
          url,
        });
        return;
      } catch {
        // User cancelled the native share sheet.
      }
    }

    await copyNewsLink();
  };

  const shareFacebook = () => {
    const url = getShareUrl();
    if (!url) return;

    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer,width=700,height=600",
    );
  };

  const shareX = () => {
    const url = getShareUrl();
    if (!url || !news) return;

    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(news.title)}&url=${encodeURIComponent(url)}`,
      "_blank",
      "noopener,noreferrer,width=700,height=600",
    );
  };

  const shareWhatsApp = () => {
    const url = getShareUrl();
    if (!url || !news) return;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${news.title}\n${url}`)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const shareEmail = () => {
    const url = getShareUrl();
    if (!url || !news) return;

    const subject = encodeURIComponent(news.title);
    const body = encodeURIComponent(
      `${news.title}\n${url}`,
    );

    window.location.href =
      `mailto:?subject=${subject}&body=${body}`;
  };

  const shareInstagram = async () => {
    await copyNewsLink();

    window.open(
      "https://www.instagram.com/",
      "_blank",
      "noopener,noreferrer",
    );
  };

  const formatDate = (date: string) => {
    const parsedDate = new Date(`${date}T12:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return new Intl.DateTimeFormat(
      locale === "ar" ? "ar-AE" : "en-GB",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      },
    ).format(parsedDate);
  };

  if (isLoading) {
    return (
      <main
        className={styles.page}
        dir={locale === "ar" ? "rtl" : "ltr"}
      >
        <section className={styles.pageHeader}>
          <div className={styles.headerPattern} />
          <div className={styles.headerInner}>
            <div className={styles.skeletonEyebrow} />
            <div className={styles.skeletonHeaderTitle} />
            <div className={styles.skeletonBreadcrumb} />
          </div>
        </section>

        <section className={styles.newsHero}>
          <div className={styles.newsHeroInner}>
            <div className={styles.skeletonImage} />

            <div className={styles.skeletonContent}>
              <div className={styles.skeletonDate} />
              <div className={styles.skeletonTitle} />
              <div className={styles.skeletonTitleShort} />
              <div className={styles.skeletonDivider} />
              <div className={styles.skeletonShare} />
            </div>
          </div>
        </section>

        <section className={styles.storySection}>
          <div className={styles.skeletonParagraph} />
          <div className={styles.skeletonParagraph} />
          <div className={styles.skeletonParagraphShort} />
        </section>
      </main>
    );
  }

  if (error || !news) {
    return (
      <main
        className={styles.page}
        dir={locale === "ar" ? "rtl" : "ltr"}
      >
        <section className={styles.notFound}>
          <span>
            {error ? t.loadErrorEyebrow : t.notFoundEyebrow}
          </span>

          <h1>
            {error ? t.loadErrorTitle : t.notFoundTitle}
          </h1>

          <p className={styles.errorDescription}>
            {error
              ? t.loadErrorDescription
              : t.notFoundDescription}
          </p>

          {error && (
            <button
              type="button"
              className={styles.retryButton}
              onClick={() => setRetryKey((value) => value + 1)}
            >
              {t.retry}
            </button>
          )}

          <Link href="/media/news">
            <span>{t.backToNews}</span>
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main
      className={styles.page}
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t.eyebrow}</span>
            </div>

            <h1>{t.title}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t.home}</Link>
              <span>/</span>
              <Link href="/media/news">{t.news}</Link>
              <span>/</span>
              <span>{news.title}</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.newsHero}>
        <div className={styles.newsHeroInner}>
          <div className={styles.featureImage}>
            <Image
              src={news.image}
              alt={news.title}
              fill
              priority
              sizes="(max-width: 900px) 100vw, 50vw"
              className={styles.featureImageElement}
            />
            <div className={styles.imageOverlay} />
          </div>

          <div className={styles.heroContent}>
            <div className={styles.dateBlock}>
              <div className={styles.dateIcon}>
                <CalendarDays size={23} strokeWidth={1.25} />
              </div>

              <div className={styles.dateText}>
                <span>{t.publicationDate}</span>
                <strong>{formatDate(news.date)}</strong>
              </div>
            </div>

            <h2>{news.title}</h2>

            <div className={styles.heroDivider} />

            <div className={styles.share}>
              <span className={styles.shareLabel}>
                {t.shareNews}
              </span>

              <div className={styles.shareActions}>
                <button
                  type="button"
                  onClick={shareFacebook}
                  aria-label={t.shareFacebook}
                  title="Facebook"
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
                  aria-label={t.shareInstagram}
                  title="Instagram"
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
                  aria-label={t.shareX}
                  title="X"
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
                  aria-label={t.shareEmail}
                  title="Email"
                >
                  <Mail size={15} strokeWidth={1.5} />
                </button>

                <button
                  type="button"
                  onClick={shareWhatsApp}
                  aria-label={t.shareWhatsApp}
                  title="WhatsApp"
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
                  onClick={shareNews}
                  aria-label={t.shareNews}
                  title={t.shareNews}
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
                  onClick={copyNewsLink}
                  aria-label={t.copyLink}
                  title={copied ? t.linkCopied : t.copyLink}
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

      <section className={styles.storySection}>
        <article
          className={styles.storyContent}
          dangerouslySetInnerHTML={{ __html: news.details }}
        />
      </section>

      <section className={styles.articleFooter}>
        <Link href="/media/news" className={styles.backLink}>
          <span className={styles.backArrow}>→</span>
          <span>{t.backToNews}</span>
        </Link>
      </section>
    </main>
  );
}
