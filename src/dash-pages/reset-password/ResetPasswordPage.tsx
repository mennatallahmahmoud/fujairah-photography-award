"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { resetPasswordRequest } from "@/services/dashboard/auth";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import styles from "../forgot-password/ForgotPasswordPage.module.css";

export default function ResetPasswordPage() {
  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const t = isArabic
    ? arMessages.auth.resetPassword
    : enMessages.auth.resetPassword;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isLoading) return;

    setNotice("");
    setIsSuccess(false);
    setIsLoading(true);

    try {
      const result = await resetPasswordRequest(
        { email, otp, password },
        locale,
      );

      if (result.ok) {
        setIsSuccess(true);
        setNotice(
          isArabic
            ? result.data.message || t.success
            : t.success,
        );
        return;
      }

      const validationMessage = result.data.errors
        ? Object.values(result.data.errors).flat()[0]
        : undefined;

      setNotice(
        isArabic
          ? validationMessage ||
              result.data.message ||
              t.error
          : t.error,
      );
    } catch {
      setNotice(t.networkError);
    } finally {
      setIsLoading(false);
    }
  }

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
                <label htmlFor="reset-email">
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
                    id="reset-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder={t.emailPlaceholder}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setNotice("");
                      setIsSuccess(false);
                    }}
                    disabled={isLoading || isSuccess}
                    required
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="reset-otp">
                  {t.otp}
                </label>

                <div className={styles.inputWrap}>
                  <ShieldCheck
                    className={styles.fieldIcon}
                    size={18}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />

                  <input
                    id="reset-otp"
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder={t.otpPlaceholder}
                    value={otp}
                    onChange={(event) => {
                      setOtp(event.target.value);
                      setNotice("");
                      setIsSuccess(false);
                    }}
                    disabled={isLoading || isSuccess}
                    required
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="reset-password">
                  {t.password}
                </label>

                <div className={styles.inputWrap}>
                  <KeyRound
                    className={styles.fieldIcon}
                    size={18}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />

                  <input
                    id="reset-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder={t.passwordPlaceholder}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setNotice("");
                      setIsSuccess(false);
                    }}
                    disabled={isLoading || isSuccess}
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((current) => !current)
                    }
                    aria-label={
                      showPassword
                        ? t.hidePassword
                        : t.showPassword
                    }
                    title={
                      showPassword
                        ? t.hidePassword
                        : t.showPassword
                    }
                    style={{
                      position: "absolute",
                      insetInlineEnd: "14px",
                      display: "grid",
                      placeItems: "center",
                      padding: 0,
                      border: 0,
                      background: "transparent",
                      color: "var(--auth-muted)",
                      cursor: "pointer",
                    }}
                  >
                    {showPassword ? (
                      <EyeOff size={18} aria-hidden="true" />
                    ) : (
                      <Eye size={18} aria-hidden="true" />
                    )}
                  </button>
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

              {!isSuccess && (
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

                <span>
                  {isSuccess ? t.backToLogin : t.backToLogin}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
