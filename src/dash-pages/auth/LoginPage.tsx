
"use client";

const UAE_PASS_CLIENT_ID = "fpa_webr_stage";

const UAE_PASS_AUTHORIZE_URL =
  "https://stg-id.uaepass.ae/idshub/authorize";

import { useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import {
  TOKEN_KEY,
  USER_KEY,
  loginRequest,
  notifyAuthChanged,
} from "@/services/dashboard/auth";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import styles from "./LoginPage.module.css";

export default function LoginPage() {
  const router = useRouter();
  const { locale } = useLanguage();
  const isArabic = locale === "ar";

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"error" | "success">(
    "error"
  );
  const [isLoading, setIsLoading] = useState(false);

  const isSubmittingRef = useRef(false);

  const t = isArabic
    ? arMessages.auth.login
    : enMessages.auth.login;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setIsLoading(true);
    setNotice("");

    try {
      const result = await loginRequest(
        email,
        password,
        isArabic ? "ar" : "en"
      );

      if (!result.ok) {
        setNotice(
          result.data.message || t.loginErrorFallback
        );
        setNoticeType("error");
        return;
      }

      if (!result.data.token) {
        setNotice(t.incompleteResponse);
        setNoticeType("error");
        return;
      }

      window.sessionStorage.setItem(
        TOKEN_KEY,
        result.data.token
      );

      if (result.data.data) {
        window.sessionStorage.setItem(
          USER_KEY,
          JSON.stringify(result.data.data)
        );
      } else {
        window.sessionStorage.removeItem(USER_KEY);
      }

      notifyAuthChanged();

      setNoticeType("success");
      setNotice(result.data.message || t.success);

      router.replace("/dashboard");
    } catch {
      setNotice(t.networkError);
      setNoticeType("error");
    } finally {
      isSubmittingRef.current = false;
      setIsLoading(false);
    }
  }




  function handleUAEPassLogin() {
    const stateBytes = new Uint8Array(32);
    window.crypto.getRandomValues(stateBytes);

    const state = Array.from(stateBytes)
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");

    const redirectUri = "https://fujphotoaward.ae/uaepassback/";

    sessionStorage.setItem("uaepass_oauth_state", state);

    const params = new URLSearchParams({
      response_type: "code",
      client_id: UAE_PASS_CLIENT_ID,
      redirect_uri: redirectUri,
      scope: "urn:uae:digitalid:profile:general",
      state,
      acr_values:
        "urn:safelayer:tws:policies:authentication:level:low",
      ui_locales: isArabic ? "ar" : "en",
    });

    window.location.assign(
      `https://stg-id.uaepass.ae/idshub/authorize?${params.toString()}`
    );
  }


  return (
    <section
      className={styles.loginPage}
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
                    ? "/images/Fujairah Photography Award-02-ar.png"
                    : "/images/Fujairah Photography Award-02.png"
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
                <label htmlFor="login-email">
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
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder={t.emailPlaceholder}
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setNotice("");
                    }}
                    required
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="login-password">
                  {t.password}
                </label>

                <div className={styles.inputWrap}>
                  <LockKeyhole
                    className={styles.fieldIcon}
                    size={18}
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />

                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder={t.passwordPlaceholder}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setNotice("");
                    }}
                    required
                  />

                  <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() =>
                      setShowPassword((current) => !current)
                    }
                    aria-label={
                      showPassword
                        ? t.hidePassword
                        : t.showPassword
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} strokeWidth={1.6} />
                    ) : (
                      <Eye size={18} strokeWidth={1.6} />
                    )}
                  </button>
                </div>
              </div>

              <div className={styles.formOptions}>
                <label className={styles.rememberOption}>
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={rememberMe}
                    onChange={(event) =>
                      setRememberMe(event.target.checked)
                    }
                  />

                  <span className={styles.customCheckbox}>
                    <svg
                      viewBox="0 0 12 10"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M1 5L4.3 8L11 1"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>

                  <span>{t.remember}</span>
                </label>

                <Link
                  href="/forgot-password"
                  className={styles.textLink}
                >
                  {t.forgot}
                </Link>
              </div>

              {notice && (
                <p
                  className={styles.notice}
                  role="status"
                  aria-live="polite"
                  data-type={noticeType}
                >
                  {notice}
                </p>
              )}

              <div className={styles.loginButtons}>
              
                <button
                  type="submit"
                  className={styles.mainButton}
                  disabled={isLoading}
                  aria-busy={isLoading}
                >
                  <span className={styles.topKey} />

                  <span className={styles.buttonText}>
                    {isLoading ? t.loading : t.submit}
                  </span>

                  <span className={styles.bottomKey1} />
                  <span className={styles.bottomKey2} />
                </button>

                <button
                  type="button"
                  className={styles.uaePassButton}
                  onClick={handleUAEPassLogin}
                  aria-label="Sign in with UAE Pass"
                >
                  <Image
                    src="/images/uaepassbutton.png"
                    alt="UAE Pass"
                    width={220}
                    height={56}
                    className={styles.uaePassImage}
                  />
                </button>

              </div>
            </form>

            <div className={styles.registerPrompt}>
              <p>{t.noAccount}</p>

              <Link
                href="/register"
                className={styles.registerLink}
              >
                {t.create}

                <ArrowUpRight
                  size={15}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </Link>
              
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
