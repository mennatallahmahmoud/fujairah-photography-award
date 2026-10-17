
"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  ClipboardList,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getParticipationDetailsRequest,
  type AllParticipationItem,
  type ParticipationFile,
} from "@/services/dashboard/all-participation";

import styles from "./ParticipationDetailsPage.module.css";

type Locale = "en" | "ar";

type DetailsMessages = {
  title: string;
  description: string;
  back: string;
  number: string;
  season: string;
  submitted: string;
  updated: string;
  country: string;
  city: string;
  address: string;
  topic: string;
  previousParticipation: string;
  amateur: string;
  yes: string;
  no: string;
  attachments: string;
  image1: string;
  image2: string;
  image3: string;
  profilePicture: string;
  loading: string;
  error: string;
  retry: string;
  unavailable: string;
  imageUnavailable: string;
};

type ImageKey = "pic1" | "pic2" | "pic3" | "profile_pic";

type ImagePreview = {
  url: string;
  name: string;
};

const imageFields: {
  key: ImageKey;
  labelKey: "image1" | "image2" | "image3" | "profilePicture";
}[] = [
  { key: "pic1", labelKey: "image1" },
  { key: "pic2", labelKey: "image2" },
  { key: "pic3", labelKey: "image3" },
  { key: "profile_pic", labelKey: "profilePicture" },
];

function formatDate(
  value: string | null | undefined,
  locale: Locale,
): string {
  if (!value) return "";

  const normalized =
    value.includes(" ") && !value.includes("T")
      ? value.replace(" ", "T")
      : value;

  const date = new Date(normalized);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getAnswer(
  value: boolean | undefined,
): "yes" | "no" | "unavailable" {
  if (typeof value !== "boolean") return "unavailable";
  return value ? "yes" : "no";
}

export default function ParticipationDetails() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentLocale = useLocale();

  const locale: Locale = currentLocale === "ar" ? "ar" : "en";
  const id = searchParams.get("id");

  const messages = (
    locale === "ar"
      ? arMessages.dashboard.participationDetails
      : enMessages.dashboard.participationDetails
  ) as DetailsMessages;

  const [participation, setParticipation] =
    useState<AllParticipationItem | null>(null);

  const [images, setImages] = useState<
    Partial<Record<ImageKey, ImagePreview>>
  >({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const objectUrls: string[] = [];

    async function loadDetails() {
      setLoading(true);
      setError("");
      setParticipation(null);
      setImages({});

      if (!id || !/^\d+$/.test(id)) {
        setError(messages.error);
        setLoading(false);
        return;
      }

      const token = sessionStorage.getItem("fpa_access_token");

      if (!token) {
        setLoading(false);
        router.replace("/login");
        return;
      }

      try {
        const result = await getParticipationDetailsRequest(
          id,
          token,
          locale,
        );

        if (cancelled) return;

        if (result.status === 401 || result.status === 403) {
          setLoading(false);
          router.replace("/login");
          return;
        }

        if (!result.ok || !result.data.data) {
          setError(result.data.message || messages.error);
          return;
        }

        const item = result.data.data;
        setParticipation(item);

        // نحمّل الصور الأربعة المطلوبة فقط، من غير dec_file.
        const availableFiles = imageFields
          .map(({ key }) => ({
            key,
            file: item.files?.[key] as
              | ParticipationFile
              | null
              | undefined,
          }))
          .filter(
            (
              entry,
            ): entry is {
              key: ImageKey;
              file: ParticipationFile;
            } => Boolean(entry.file?.url),
          );

        const loadedImages = await Promise.all(
          availableFiles.map(async ({ key, file }) => {
            try {
              const imageResponse = await fetch(file.url, {
                headers: {
                  Authorization: `Bearer ${token}`,
                  Accept: "image/*",
                },
                cache: "no-store",
              });

              if (!imageResponse.ok) return null;

              const blob = await imageResponse.blob();

              if (!blob.type.startsWith("image/")) {
                return null;
              }

              const objectUrl = URL.createObjectURL(blob);
              objectUrls.push(objectUrl);

              return {
                key,
                image: {
                  url: objectUrl,
                  name: file.name || "",
                },
              };
            } catch {
              return null;
            }
          }),
        );

        if (cancelled) return;

        const nextImages: Partial<Record<ImageKey, ImagePreview>> = {};

        loadedImages.forEach((entry) => {
          if (entry) {
            nextImages[entry.key] = entry.image;
          }
        });

        setImages(nextImages);
      } catch {
        if (!cancelled) {
          setError(messages.error);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadDetails();

    return () => {
      cancelled = true;
      objectUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [id, locale, retryKey, router, messages.error]);

  const isArabic = locale === "ar";
  const BackIcon = isArabic ? ArrowRight : ArrowLeft;

  function renderAnswer(value: boolean | undefined) {
    const answer = getAnswer(value);

    if (answer === "unavailable") {
      return (
        <span className={styles.unavailable}>
          {messages.unavailable}
        </span>
      );
    }

    return (
      <div
        className={styles.answerGroup}
        role="radiogroup"
        aria-label={
          answer === "yes" ? messages.yes : messages.no
        }
      >
        {(["yes", "no"] as const).map((option) => {
          const selected = option === answer;

          return (
            <div
              key={option}
              className={`${styles.answerOption} ${
                selected ? styles.answerSelected : ""
              }`}
              aria-checked={selected}
              role="radio"
            >
              <span className={styles.radioCircle}>
                {selected && (
                  <span className={styles.radioInner} />
                )}
              </span>

              <span>{messages[option]}</span>
            </div>
          );
        })}
      </div>
    );
  }

  function renderValue(value: string | null | undefined) {
    return value ? (
      <span className={styles.value}>{value}</span>
    ) : (
      <span className={styles.unavailable}>
        {messages.unavailable}
      </span>
    );
  }

  return (
    <main className={styles.page} dir={isArabic ? "rtl" : "ltr"}>
      <div className={styles.container}>

        <header className={styles.pageHeader}>

          <div className={styles.headerText}>
            <h1 className={styles.title}>{messages.title}</h1>
            <p className={styles.description}>
              {messages.description}
            </p>
          </div>
            <button
                type="button"
                className={styles.backButton}
                onClick={() =>
                    router.push("/dashboard/all-participations")
                }
                >
                <span>{messages.back}</span>
                <BackIcon size={17} className="rotate-180"/>
            </button>
        </header>

        {loading ? (
          <div className={styles.state} role="status">
            <span className={styles.spinner} />
            <p>{messages.loading}</p>
          </div>
        ) : error ? (
          <div className={styles.state} role="alert">
            <div className={styles.stateIcon}>
              <RefreshCw size={22} />
            </div>

            <p>{error}</p>

            <button
              type="button"
              className={styles.retryButton}
              onClick={() => setRetryKey((previous) => previous + 1)}
            >
              <RefreshCw size={15} />
              {messages.retry}
            </button>
          </div>
        ) : participation ? (
          <>
            <section className={styles.summaryCard}>
              <div className={styles.summaryMain}>
                <span className={styles.summaryLabel}>
                  {messages.number}
                </span>

                <strong className={styles.participationCode}>
                  {participation.code}
                </strong>
              </div>

              <div className={styles.summaryMeta}>
                <span className={styles.metaLabel}>
                  {messages.season}
                </span>

                <strong>
                  {participation.season?.name ||
                    messages.unavailable}
                </strong>
              </div>

              <div className={styles.summaryMeta}>
                <span className={styles.metaLabel}>
                  {messages.submitted}
                </span>

                <strong>
                  {formatDate(participation.submittedAt, locale) ||
                    messages.unavailable}
                </strong>
              </div>

              <div className={styles.summaryMeta}>
                <span className={styles.metaLabel}>
                  {messages.updated}
                </span>

                <strong>
                  {formatDate(participation.updatedAt, locale) ||
                    messages.unavailable}
                </strong>
              </div>
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionIcon}>
                  <ClipboardList size={19} />
                </span>

                <h2>{messages.title}</h2>
              </div>

              <div className={styles.detailsGrid}>
                <div className={styles.detailField}>
                  <span className={styles.label}>
                    {messages.country}
                  </span>
                  {renderValue(participation.country?.name)}
                </div>

                <div className={styles.detailField}>
                  <span className={styles.label}>
                    {messages.city}
                  </span>
                  {renderValue(participation.city)}
                </div>

                <div
                  className={`${styles.detailField} ${styles.fullWidth}`}
                >
                  <span className={styles.label}>
                    {messages.address}
                  </span>
                  {renderValue(participation.address)}
                </div>

                <div
                  className={`${styles.detailField} ${styles.fullWidth}`}
                >
                  <span className={styles.label}>
                    {messages.topic}
                  </span>
                  {renderValue(participation.topic?.name)}
                </div>

                <div className={styles.detailField}>
                  <span className={styles.label}>
                    {messages.previousParticipation}
                  </span>

                  {renderAnswer(participation.hasParticipatedBefore)}
                </div>

                <div className={styles.detailField}>
                  <span className={styles.label}>
                    {messages.amateur}
                  </span>

                  {renderAnswer(participation.isAmateur)}
                </div>
              </div>
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionIcon}>
                  <ImageIcon size={20} />
                </span>

                <div>
                  <h2>{messages.attachments}</h2>
                </div>
              </div>

              <div className={styles.imagesGrid}>
                {imageFields.map(({ key, labelKey }) => {
                  const image = images[key];

                  return (
                    <article
                      className={styles.imageCard}
                      key={key}
                    >
                      <div className={styles.imageFrame}>
                        {image ? (
                          <a
                            className={styles.imageLink}
                            href={image.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={messages[labelKey]}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              className={styles.image}
                              src={image.url}
                              alt={messages[labelKey]}
                            />
                          </a>
                        ) : (
                          <div className={styles.imageUnavailable}>
                            <ImageIcon size={27} />
                            <span>
                              {messages.imageUnavailable}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className={styles.imageCaption}>
                        <span className={styles.imageLabel}>
                          {messages[labelKey]}
                        </span>

                        {image && (
                          <span
                            className={styles.fileName}
                            title={image.name}
                          >
                            {image.name}
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
