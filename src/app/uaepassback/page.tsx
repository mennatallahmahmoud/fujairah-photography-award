
"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "./callback.module.css";

const UAE_PASS_LOGIN_URL =
  "https://fujphotoaward.ae/fujairahphotoAward/public/api/v1/auth/uaepass/login";


type AuthenticationStage = "checking" | "sending" | "success" | "error";

type UAEPassLoginResponse = {
  message?: string;
  token?: string;
  isNew?: boolean;
  profileComplete?: boolean;
  data?: Record<string, unknown>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function UAEPassCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter()
  const startedRef = useRef(false);

  const [stage, setStage] = useState<AuthenticationStage>("checking");
  const [status, setStatus] = useState(
    "Checking UAE PASS authentication..."
  );

  useEffect(() => {
    if (startedRef.current) return;

    const authorizationCode = searchParams.get("code");
    const returnedState = searchParams.get("state");
    const error = searchParams.get("error");
    const errorDescription = searchParams.get("error_description");

    if (!authorizationCode && !error) return;

    startedRef.current = true;

    const processCallback = async () => {
      await Promise.resolve();

      if (error) {
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname
        );

        setStage("error");
        setStatus(
          errorDescription ||
            "UAE PASS authentication was not completed."
        );
        return;
      }

      if (!authorizationCode) {
        setStage("error");
        setStatus("Authorization code was not received.");
        return;
      }

      const savedState = sessionStorage.getItem("uaepass_oauth_state");

      if (!returnedState || returnedState !== savedState) {
        window.history.replaceState(
          {},
          document.title,
          window.location.pathname
        );

        setStage("error");
        setStatus("Invalid authentication state. Please try again.");
        return;
      }

      sessionStorage.removeItem("uaepass_oauth_state");

      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      );

      setStage("sending");
      setStatus("Completing your login...");

      try {
        const loginUrl = new URL(UAE_PASS_LOGIN_URL);

        loginUrl.searchParams.set("code", authorizationCode);

        const currentLanguage = localStorage.getItem("language");

        if (currentLanguage === "en") {
          loginUrl.searchParams.set("lang", "en");
        }

        console.log("UAE PASS Backend Request URL:", loginUrl.toString());

        const response = await fetch(loginUrl.toString(), {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
        });

        const responseText = await response.text();

        let result: UAEPassLoginResponse = {};

        try {
          const parsed: unknown = JSON.parse(responseText);

          if (isRecord(parsed)) {
            result = parsed as UAEPassLoginResponse;
          }
        } catch {
          // Keep an empty result if the response is not valid JSON.
        }

        if (!response.ok || !result.token || !result.data) {
          throw new Error(
            result.message
          );
        }

        sessionStorage.setItem("fpa_access_token", result.token);
        sessionStorage.setItem(
          "fpa_auth_user",
          JSON.stringify(result.data)
        );

        window.dispatchEvent(new Event("fpa-auth-changed"));

        setStage("success");
        setStatus("Login successful. Redirecting...");

        window.location.replace("/dashboard/");
      } catch (err) {
        setStage("error");
        setStatus(
          err instanceof Error
            ? err.message
            : "Something went wrong. Please try again."
        );
      }
    };

    void processCallback();
  }, [searchParams]);

  const isLoading = stage === "checking" || stage === "sending";

  return (
    <main className={styles.callbackPage}>
      <div className={styles.callbackCard}>
        <div className={styles.awardName}>
          FUJAIRAH PHOTOGRAPHY AWARD
        </div>

        <div className={`${styles.statusIcon} ${styles[stage]}`}>
          {isLoading ? (
            <span className={styles.spinner} />
          ) : stage === "success" ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          )}
        </div>

        <h1 className={styles.heading}>
          {stage === "checking"
            ? "Verifying your account"
            : stage === "sending"
              ? "Completing your login"
              : stage === "success"
                ? "Login successful"
                : "Authentication failed"}
        </h1>

        <p className={styles.statusMessage}>{status}</p>

        {stage === "error" && (
          <button
            className={styles.retryButton}
            onClick={() => router.push("/login/")}
          >
            Back to Login
          </button>
        )}
      </div>
    </main>
  );
}

export default function UAEPassCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className={styles.loadingPage}>
          Loading...
        </main>
      }
    >
      <UAEPassCallbackContent />
    </Suspense>
  );
}
