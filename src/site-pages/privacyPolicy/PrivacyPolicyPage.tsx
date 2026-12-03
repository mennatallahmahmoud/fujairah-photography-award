
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Home, RefreshCw } from "lucide-react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getPrivacyPolicy,
  type PrivacyPolicyData,
} from "@/services/site/privacyPolicy";

import styles from "./PrivacyPolicyPage.module.css";
import InnerPageHeader from "@/components/shared/InnerPageHeader/InnerPageHeader";

export default function PrivacyPolicyPage() {
  const { locale, isArabic } = useLanguage();

  const t = isArabic
    ? arMessages.privacyPolicy
    : enMessages.privacyPolicy;

  const [policy, setPolicy] = useState<PrivacyPolicyData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadPolicy = async () => {
      try {
        setIsLoading(true);
        setError(false);

        const data = await getPrivacyPolicy(locale);

        if (isMounted) {
          setPolicy(data);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Privacy policy error:", err);
          setError(true);
          setPolicy(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadPolicy();

    return () => {
      isMounted = false;
    };
  }, [locale, retryCount]);

  return (
    <main
      className={`${styles.page} ${isArabic ? styles.rtl : styles.ltr}`}
      dir={isArabic ? "rtl" : "ltr"}
    >

      {/* PAGE HEADER */}
      <InnerPageHeader
        title={policy?.title || t.title}
        homeLabel={t.home}
      />


      {/* Privacy Policy Content */}
      <section className={styles.contentSection}>
        <div className={styles.contentPattern} />

        <div className={styles.contentContainer}>
          {isLoading ? (
            <div className={styles.stateContainer}>
              <div className={styles.loader} />
              <p>{t.loading}</p>
            </div>
          ) : error ? (
            <div className={styles.stateContainer}>
              <div className={styles.stateIcon}>!</div>

              <h2>{t.errorTitle}</h2>
              <p>{t.error}</p>

              <button
                type="button"
                onClick={() => setRetryCount((prev) => prev + 1)}
                className={styles.retryButton}
              >
                <RefreshCw size={16} />
                {t.retry}
              </button>
            </div>
          ) : policy?.details ? (
            <article className={styles.policyArticle}>

              <div
                className={styles.policyContent}
                dangerouslySetInnerHTML={{
                  __html: policy.details,
                }}
              />
            </article>
          ) : (
            <div className={styles.stateContainer}>
              <div className={styles.stateIcon}>—</div>

              <h2>{t.emptyTitle}</h2>
              <p>{t.empty}</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
