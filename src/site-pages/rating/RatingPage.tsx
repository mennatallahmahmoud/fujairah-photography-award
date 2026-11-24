
"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { BASE_URL } from "@/services/api";
import styles from "./RatingPage.module.css";

const ratings = [
  { value: 1, emoji: "😞", labelKey: "veryBad" },
  { value: 2, emoji: "😕", labelKey: "bad" },
  { value: 3, emoji: "😐", labelKey: "average" },
  { value: 4, emoji: "😊", labelKey: "good" },
  { value: 5, emoji: "🤩", labelKey: "excellent" },
] as const;

type SubmitStatus = "success" | "error" | "invalid" | null;

type CertificateData = {
  event: string;
};

type CertificateApiResponse = {
  data?: CertificateData | null;
  message?: string;
};

type RatingApiResponse = {
  message?: string;
  data?: {
    rating?: number;
  } | null;
};

type ValidationState = {
  hash: string;
  isValid: boolean;
  eventTitle: string;
};

const API_BASE_URL = BASE_URL.endsWith("/")
  ? BASE_URL
  : `${BASE_URL}/`;

function isValidCertificateData(
  data: CertificateData | null | undefined,
): data is CertificateData {
  return Boolean(
    data &&
      typeof data.event === "string" &&
      data.event.trim(),
  );
}

export default function RatingPage() {
  const t = useTranslations("rating");
  const searchParams = useSearchParams();
  const hash = searchParams.get("hash_code")?.trim() ?? "";

  const [validation, setValidation] =
    useState<ValidationState | null>(null);

  const [rating, setRating] = useState<number | null>(null);
  const [status, setStatus] = useState<SubmitStatus>(null);
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentValidation =
    validation?.hash === hash ? validation : null;

  const isCheckingHash =
    Boolean(hash) && currentValidation === null;

  const isHashValid = currentValidation?.isValid === true;
  const eventTitle = currentValidation?.eventTitle ?? "";

  useEffect(() => {
    if (!hash) return;

    const controller = new AbortController();

    async function validateHash() {
      try {
        const response = await fetch(
          `${API_BASE_URL}api/v1/certificate/${encodeURIComponent(hash)}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
            cache: "no-store",
            signal: controller.signal,
          },
        );

        if (controller.signal.aborted) return;

        if (!response.ok) {
          setValidation({
            hash,
            isValid: false,
            eventTitle: "",
          });
          return;
        }

        const payload =
          (await response.json()) as CertificateApiResponse;

        if (controller.signal.aborted) return;

        if (!isValidCertificateData(payload.data)) {
          setValidation({
            hash,
            isValid: false,
            eventTitle: "",
          });
          return;
        }

        setRating(null);
        setStatus(null);
        setMessage("");

        setValidation({
          hash,
          isValid: true,
          eventTitle: payload.data.event.trim(),
        });
      } catch {
        if (controller.signal.aborted) return;

        setValidation({
          hash,
          isValid: false,
          eventTitle: "",
        });
      }
    }

    void validateHash();

    return () => controller.abort();
  }, [hash]);

  async function handleSubmit() {
    if (
      !rating ||
      isSubmitting ||
      status === "success" ||
      !hash ||
      !isHashValid
    ) {
      return;
    }

    setIsSubmitting(true);
    setStatus(null);
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}api/v1/rate/${encodeURIComponent(hash)}`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            rating: String(rating),
          }),
        },
      );

      const payload =
        (await response.json().catch(() => null)) as
          | RatingApiResponse
          | null;

      const backendMessage =
        typeof payload?.message === "string"
          ? payload.message
          : "";

      if (!response.ok) {
        if (response.status === 404) {
          setValidation({
            hash,
            isValid: false,
            eventTitle: "",
          });

          setStatus("invalid");
          setMessage(
            backendMessage || t("errors.invalidLink"),
          );
          return;
        }

        setStatus("error");
        setMessage(
          backendMessage || t("errors.submitFailed"),
        );
        return;
      }

      if (payload?.data?.rating === undefined) {
        setStatus("error");
        setMessage(
          backendMessage || t("errors.confirmationFailed"),
        );
        return;
      }

      setStatus("success");
      setMessage(
        backendMessage || t("successMessage"),
      );
    } catch {
      setStatus("error");
      setMessage(t("errors.connectionFailed"));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isCheckingHash) {
    return (
      <main className={styles.page} dir="rtl">
        <section className={styles.ratingCard}>
          <div className={styles.topAccent} aria-hidden="true" />

          <header className={styles.header}>
            <h1 className={styles.title}>
              {t("checkingTitle")}
            </h1>

            <p className={styles.description}>
              {t("checkingDescription")}
            </p>
          </header>
        </section>
      </main>
    );
  }

  if (!hash || !isHashValid || status === "invalid") {
    return (
      <main className={styles.page} dir="rtl">
        <section className={styles.ratingCard}>
          <header className={styles.header}>
            <h1 className={styles.title}>
              {t("invalidTitle")}
            </h1>

            <p className={styles.description}>
              {t("invalidDescription")}
              <br />
              {t("invalidHint")}
            </p>
          </header>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page} dir="rtl">
      <section className={styles.ratingCard}>
        <header className={styles.header}>
          <h1 className={styles.title}>{eventTitle}</h1>

          <p className={styles.description}>
            {t("description")}
          </p>
        </header>

        <div className={styles.divider} aria-hidden="true">
          <span />
        </div>

        <section className={styles.ratingSection}>
          <h2 className={styles.question}>
            {t("question")}
          </h2>

          <div className={styles.ratingOptions}>
            {ratings.map((item) => {
              const isSelected = rating === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  className={`${styles.ratingOption} ${
                    isSelected ? styles.selected : ""
                  }`}
                  onClick={() => {
                    setRating(item.value);
                    setStatus(null);
                    setMessage("");
                  }}
                  disabled={isSubmitting || status === "success"}
                  aria-pressed={isSelected}
                  aria-label={t("ratingAriaLabel", {
                    value: item.value,
                    label: t(`labels.${item.labelKey}`),
                  })}
                >
                  <span
                    className={styles.emoji}
                    aria-hidden="true"
                  >
                    {item.emoji}
                  </span>

                  <span
                    className={styles.stars}
                    aria-hidden="true"
                  >
                    {"★".repeat(item.value)}
                  </span>
                </button>
              );
            })}
          </div>

          <p
            className={`${styles.ratingLabel} ${
              rating ? styles.ratingLabelVisible : ""
            }`}
            aria-live="polite"
          >
            {rating
              ? t(
                  `labels.${
                    ratings.find((item) => item.value === rating)!
                      .labelKey
                  }`,
                )
              : t("chooseRating")}
          </p>
        </section>

        <button
          type="button"
          className={styles.submitButton}
          onClick={handleSubmit}
          disabled={
            !rating || isSubmitting || status === "success"
          }
        >
          {isSubmitting
            ? t("submitting")
            : status === "success"
              ? t("submitted")
              : t("submit")}

          {status === "success" && (
            <span aria-hidden="true">✓</span>
          )}
        </button>

        {message && (
          <div
            className={`${styles.feedbackMessage} ${
              status === "success"
                ? styles.successMessage
                : styles.errorMessage
            }`}
            role="status"
          >
            {message}
          </div>
        )}

        <footer className={styles.footer}>
          <span className={styles.footerLine} />
          <p>{t("footer")}</p>
        </footer>
      </section>
    </main>
  );
}
