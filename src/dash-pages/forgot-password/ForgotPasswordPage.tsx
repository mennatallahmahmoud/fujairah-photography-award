"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Mail,
} from "lucide-react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { forgotPasswordRequest } from "@/services/dashboard/auth";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import styles from "./ForgotPasswordPage.module.css";

export default function ForgotPasswordPage() {
  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const t = isArabic
    ? arMessages.auth.forgotPassword
    : enMessages.auth.forgotPassword;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isLoading || isSuccess) return;

    setNotice("");
    setIsLoading(true);

    try {
      const result = await forgotPasswordRequest(
        email,
        locale,
      );

      if (result.ok) {
        setIsSuccess(true);
        setNotice(t.successNotice);
        return;
      }

      setNotice(
        result.data.message || t.error,
      );
    } catch {
      setNotice(t.networkError);
    } finally {
      setIsLoading(false);
    }
  }

  const resetPasswordHref = `/reset-password?email=${encodeURIComponent(
    email.trim(),
  )}`;

  return (
    <section
      className={styles.forgotPage}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className={styles.shell}>
        <aside className={styles.visualPanel}>
          <div className={styles.visualImage} />
          <div className={styles.visualOverlay} />

          <div className={styles.visualTop}>
            <span className={styles.visualMark}>
              <span />
              {t.visualEyebrow}
            </span>
          </div>

          <div className={styles.visualContent}>
            <span className={styles.visualRule} />

            <p className={styles.visualKicker}>
              FUJAIRAH PHOTOGRAPHY AWARD
            </p>

            <h2>{t.visualHeading}</h2>

            <p className={styles.visualDescription}>
              {t.visualDescription}
            </p>
          </div>

          <div className={styles.visualBottom}>
            <span>{t.secure}</span>
          </div>
        </aside>

        <div className={styles.formPanel}>
          <div className={styles.formInner}>
            <div className={styles.mobileBrand}>
              <Image
                src={
                  isArabic
                    ? "/Menna/fujairah-photography-award/images/Fujairah Photography Award-02-ar.png"
                    : "/Menna/fujairah-photography-award/images/Fujairah Photography Award-02.png"
                }
                alt="Fujairah Photography Award"
                width={225}
                height={60}
                priority
                className={styles.brandLogo}
              />
            </div>

            <div className={styles.formHeading}>
              <span className={styles.eyebrow}>
                <span />
                {t.eyebrow}
              </span>

              <h1>{t.heading}</h1>

              <p>{t.description}</p>
            </div>

            <form
              className={styles.form}
              onSubmit={handleSubmit}
            >
              <div className={styles.field}>
                <label htmlFor="forgot-email">
                  {t.email}
                </label>

                <div className={styles.inputWrap}>
                  <Mail
                    className={styles.fieldIcon}
                    size={18}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />

                  <input
                    id="forgot-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder={t.emailPlaceholder}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setNotice("");
                    }}
                    disabled={isLoading || isSuccess}
                    required
                  />
                </div>
              </div>

              {notice && (
                <p
                  className={styles.notice}
                  role={isSuccess ? "status" : "alert"}
                  aria-live="polite"
                >
                  {notice}
                </p>
              )}

              {isSuccess && (
                <p
                  className={styles.continueHint}
                  aria-live="polite"
                >
                  {t.continueHint}
                </p>
              )}

              {isSuccess ? (
                <Link
                  href={resetPasswordHref}
                  className={styles.mainButton}
                >
                  <span className={styles.topKey} />

                  <span className={styles.buttonText}>
                    {t.continueToReset}
                  </span>

                  <span className={styles.bottomKey1} />
                  <span className={styles.bottomKey2} />
                </Link>
              ) : (
                <button
                  type="submit"
                  className={styles.mainButton}
                  disabled={isLoading}
                >
                  <span className={styles.topKey} />

                  <span className={styles.buttonText}>
                    {isLoading
                      ? t.loading
                      : t.submit}
                  </span>

                  <span className={styles.bottomKey1} />
                  <span className={styles.bottomKey2} />
                </button>
              )}
            </form>

            <div className={styles.backPrompt}>
              <Link
                href="/login"
                className={styles.backLink}
              >
                {isArabic ? (
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                ) : (
                  <ArrowLeft
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                )}

                <span>{t.backToLogin}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}