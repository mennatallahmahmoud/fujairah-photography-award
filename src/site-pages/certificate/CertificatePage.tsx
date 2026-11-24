
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { BASE_URL } from "@/services/api";
import styles from "./CertificatePage.module.css";

type CertificateData = {
  name: string;
  event: string;
  dateFrom: string;
  dateTo: string;
};

type CertificateApiResponse = {
  data?: CertificateData | null;
};

type CertificateResult = {
  hashCode: string;
  status: "success" | "invalid";
  data: CertificateData | null;
};

const certificateAssets = {
  awardLogo: "/images/Fujairah Photography Award-01.png",
  partnerLogo: "/images/logo-ar.png",
  heading: "/images/certificate-title.png",
};

const INITIAL_SIZE = {
  width: 1122.52,
  height: 793.7,
  scale: 1,
};

const API_BASE_URL = BASE_URL.endsWith("/")
  ? BASE_URL
  : `${BASE_URL}/`;

function isValidCertificateData(
  data: CertificateData | null | undefined,
): data is CertificateData {
  return Boolean(
    data &&
      typeof data.name === "string" &&
      data.name.trim() &&
      typeof data.event === "string" &&
      data.event.trim() &&
      typeof data.dateFrom === "string" &&
      data.dateFrom.trim() &&
      typeof data.dateTo === "string" &&
      data.dateTo.trim(),
  );
}

function formatDate(date: string) {
  const parts = date.split("-");

  if (parts.length !== 3) return date;

  const [year, month, day] = parts;

  if (!year || !month || !day) return date;

  // Keep date digits in English.
  return `${toEnglishDigits(year)}-${toEnglishDigits(month)}-${toEnglishDigits(day)}`;
}

function toEnglishDigits(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, (digit) => {
    const arabicIndicDigits = "٠١٢٣٤٥٦٧٨٩";
    const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

    const arabicIndex = arabicIndicDigits.indexOf(digit);
    if (arabicIndex !== -1) return String(arabicIndex);

    const persianIndex = persianDigits.indexOf(digit);
    if (persianIndex !== -1) return String(persianIndex);

    return digit;
  });
}

export default function CertificatePage() {
  const searchParams = useSearchParams();
  const hashCode = searchParams.get("hash_code")?.trim() ?? "";

  const pageRef = useRef<HTMLElement>(null);
  const certificateRef = useRef<HTMLElement>(null);

  const [result, setResult] = useState<CertificateResult | null>(null);
  const [previewSize, setPreviewSize] = useState(INITIAL_SIZE);

  useEffect(() => {
    if (!hashCode) return;

    const controller = new AbortController();

    async function fetchCertificate() {
      try {
        const response = await fetch(
          `${API_BASE_URL}api/v1/certificate/${encodeURIComponent(hashCode)}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
            cache: "no-store",
            signal: controller.signal,
          },
        );

        if (!response.ok) {
          setResult({
            hashCode,
            status: "invalid",
            data: null,
          });
          return;
        }

        const payload =
          (await response.json()) as CertificateApiResponse;

        if (!isValidCertificateData(payload.data)) {
          setResult({
            hashCode,
            status: "invalid",
            data: null,
          });
          return;
        }

        setResult({
          hashCode,
          status: "success",
          data: payload.data,
        });
      } catch {
        if (controller.signal.aborted) return;

        setResult({
          hashCode,
          status: "invalid",
          data: null,
        });
      }
    }

    void fetchCertificate();

    return () => controller.abort();
  }, [hashCode]);

  const certificateData =
    result?.hashCode === hashCode && result.status === "success"
      ? result.data
      : null;

  const isInvalid =
    !hashCode ||
    (result?.hashCode === hashCode && result.status === "invalid");

  useEffect(() => {
    if (!certificateData) return;

    const page = pageRef.current;
    const certificate = certificateRef.current;

    if (!page || !certificate) return;

    const updatePreview = () => {
      const certificateWidth = certificate.offsetWidth;
      const certificateHeight = certificate.offsetHeight;

      if (!certificateWidth || !certificateHeight) return;

      const pageStyles = window.getComputedStyle(page);

      const horizontalPadding =
        parseFloat(pageStyles.paddingLeft) +
        parseFloat(pageStyles.paddingRight);

      const availableWidth = Math.max(
        0,
        page.clientWidth - horizontalPadding,
      );

      const scale = Math.min(1, availableWidth / certificateWidth);

      setPreviewSize((current) => {
        const next = {
          width: certificateWidth * scale,
          height: certificateHeight * scale,
          scale,
        };

        if (
          Math.abs(current.width - next.width) < 0.5 &&
          Math.abs(current.height - next.height) < 0.5 &&
          Math.abs(current.scale - next.scale) < 0.001
        ) {
          return current;
        }

        return next;
      });
    };

    updatePreview();

    const observer = new ResizeObserver(updatePreview);
    observer.observe(page);
    window.addEventListener("resize", updatePreview);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updatePreview);
    };
  }, [certificateData]);

  const handlePrint = async () => {
    try {
      await document.fonts.ready;
    } finally {
      window.print();
    }
  };

  if (isInvalid) {
    return (
      <main className={styles.page} dir="rtl">
        <div className={styles.certificateError}>
          <h1>شهادة غير صالحة</h1>
          <p>الشهادة غير صالحة أو غير موجودة.</p>
        </div>
      </main>
    );
  }

  if (!certificateData) {
    return (
      <main className={styles.page} dir="rtl">
        <div className={styles.certificateLoading}>
          جارٍ تحميل الشهادة...
        </div>
      </main>
    );
  }

  return (
    <main ref={pageRef} className={styles.page} dir="rtl">
      <button
        type="button"
        className={styles.printButton}
        onClick={handlePrint}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v7H7z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <span>طباعة الشهادة</span>
      </button>

      <div
        className={styles.certificatePreview}
        style={{
          width: `${previewSize.width}px`,
          height: `${previewSize.height}px`,
        }}
      >
        <article
          ref={certificateRef}
          className={styles.certificate}
          dir="rtl"
          aria-label="شهادة شكر وتقدير"
          style={{
            transform: `scale(${previewSize.scale})`,
          }}
        >
          <div className={styles.outerFrame}>
            <div className={styles.innerFrame}>
              <div className={styles.pattern} aria-hidden="true" />

              <div
                className={styles.cornerOrnament}
                aria-hidden="true"
              />

              <header className={styles.header}>
                <div className={styles.awardLogoSlot}>
                  <Image
                    className={styles.awardLogo}
                    src={certificateAssets.awardLogo}
                    alt="شعار جائزة الفجيرة للتصوير الضوئي"
                    width={400}
                    height={350}
                    priority
                  />
                </div>

                <div className={styles.partnerLogoSlot}>
                  <Image
                    className={styles.partnerLogo}
                    src={certificateAssets.partnerLogo}
                    alt="شعار هيئة الفجيرة للثقافة والإعلام"
                    width={620}
                    height={350}
                    priority
                  />
                </div>
              </header>

              <div className={styles.headingSlot}>
                <Image
                  className={styles.headingImage}
                  src={certificateAssets.heading}
                  alt="شهادة شكر وتقدير"
                  width={1100}
                  height={340}
                  priority
                />
              </div>

              <section className={styles.content}>
                <p className={styles.awardDescription}>
                  تتقدم جائزة الفجيرة للتصوير الضوئي في دورتها الثامنة{" "}
                  <span dir="ltr">2026 / 2027</span>
                </p>

                <p className={styles.appreciationText}>
                  بجزيل الشكر والتقدير إلى
                </p>

                <h1 className={styles.recipientName}>
                  السيد (ة) / {certificateData.name}
                </h1>

                <p className={styles.activity}>
                  للمشاركة في {certificateData.event}
                </p>

                <p className={styles.organizer}>
                  والتي نظمتها هيئة الفجيرة للثقافة والإعلام وذلك خلال
                  الفترة من{" "}
                  <span dir="ltr">
                    {formatDate(certificateData.dateFrom)}
                  </span>
                  {" "}إلى{" "}
                  <span dir="ltr">
                    {formatDate(certificateData.dateTo)}
                  </span>
                </p>
              </section>

              <footer className={styles.signatures}>
                <div className={styles.signature}>
                  <p className={styles.signerName}>
                    سعادة / ناصر محمد اليماحي
                  </p>
                  <p className={styles.signerTitle}>
                    المدير التنفيذي
                  </p>
                </div>

                <div className={styles.signature}>
                  <p className={styles.signerName}>
                    يزن عمر
                  </p>
                  <p className={styles.signerTitle}>
                    عضو لجنة التحكيم
                  </p>
                </div>
              </footer>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
