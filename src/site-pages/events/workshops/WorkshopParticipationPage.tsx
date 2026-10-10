"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  MapPin,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { getWorkshopById } from "./workshopsData";
import styles from "../RegisterEventPage.module.css";

type WorkshopParticipationPageProps = {
  workshopId: string;
};

export default function WorkshopParticipationPage({
  workshopId,
}: WorkshopParticipationPageProps) {
  const t = useTranslations(
    "events.workshops.participation"
  );

  const [submitted, setSubmitted] = useState(false);

  const workshop = getWorkshopById(workshopId);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    nationality: "",
    terms: false,
  });

  const handleChange = (
    field: keyof typeof formData,
    value: string | boolean
  ) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setSubmitted(true);
  };

  if (!workshop) {
    return (
      <main className={styles.page}>
        <section className={styles.emptyState}>
          <span>{t("notFoundLabel")}</span>

          <h1>
            {t("notFoundTitle")}
            <br />
            {t("notFoundDescription")}
          </h1>

          <Link href="/events/workshops">
            <span>{t("backToWorkshops")}</span>

            <ArrowRight
              size={16}
              strokeWidth={1.4}
            />
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      {/* =====================================================
          PAGE HEADER
      ====================================================== */}

      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t("eyebrow")}</span>
            </div>

            <h1>{t("pageTitle")}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t("home")}</Link>
              <span>/</span>

              <Link href="/events/workshops">
                {t("workshops")}
              </Link>

              <span>/</span>

              <Link
                href={`/events/workshops/${workshop.id}`}
              >
                {workshop.title}
              </Link>

              <span>/</span>

              <span>{t("pageTitle")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          PARTICIPATION
      ====================================================== */}

      <section className={styles.registrationSection}>
        <div className={styles.registrationGrid}>
          {/* =================================================
              WORKSHOP INFORMATION
          ================================================= */}

          <aside className={styles.eventInfo}>
            <div className={styles.eventImage}>
              <Image
                src={workshop.image}
                alt={workshop.title}
                fill
                sizes="(max-width: 1050px) 100vw, 45vw"
                className={styles.eventImageElement}
              />
            </div>

            <div className={styles.eventOverlay} />

            <div className={styles.eventContent}>
              <h2>{workshop.title}</h2>

              <p className={styles.eventDescription}>
                {workshop.description}
              </p>

              <div className={styles.eventMeta}>
                {/* START DATE */}

                <div className={styles.metaItem}>
                  <div className={styles.metaIcon}>
                    <CalendarDays
                      size={19}
                      strokeWidth={1.35}
                    />
                  </div>

                  <div className={styles.metaContent}>
                    <span>{t("startDate")}</span>

                    <strong>
                      {workshop.startDate}
                    </strong>
                  </div>
                </div>

                {/* END DATE */}

                <div className={styles.metaItem}>
                  <div className={styles.metaIcon}>
                    <CalendarDays
                      size={19}
                      strokeWidth={1.35}
                    />
                  </div>

                  <div className={styles.metaContent}>
                    <span>{t("endDate")}</span>

                    <strong>
                      {workshop.endDate}
                    </strong>
                  </div>
                </div>

                {/* LOCATION */}

                <div className={styles.metaItem}>
                  <div className={styles.metaIcon}>
                    <MapPin
                      size={19}
                      strokeWidth={1.35}
                    />
                  </div>

                  <div className={styles.metaContent}>
                    <span>{t("location")}</span>

                    <strong>
                      {workshop.location}
                    </strong>
                  </div>
                </div>

                {/* PARTICIPATION */}

                <div className={styles.metaItem}>
                  <div className={styles.metaIcon}>
                    <Users
                      size={19}
                      strokeWidth={1.35}
                    />
                  </div>

                  <div className={styles.metaContent}>
                    <span>{t("participation")}</span>

                    <strong>
                      {workshop.participation}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* =================================================
              FORM
          ================================================= */}

          <div className={styles.formPanel}>
            {!submitted ? (
              <div className={styles.formWrapper}>
                <div className={styles.formHeader}>
                  <p>{t("yourDetails")}</p>

                  <h2>{t("formTitle")}</h2>

                  <span>
                    {t("formDescription")}
                  </span>
                </div>

                <form
                  className={styles.form}
                  onSubmit={handleSubmit}
                >
                  <div className={styles.formGrid}>
                    {/* Full Name */}

                    <div className={styles.field}>
                      <label htmlFor="fullName">
                        {t("fullName")}
                        <span>*</span>
                      </label>

                      <input
                        id="fullName"
                        type="text"
                        value={formData.fullName}
                        onChange={(event) =>
                          handleChange(
                            "fullName",
                            event.target.value
                          )
                        }
                        placeholder={t(
                          "fullNamePlaceholder"
                        )}
                        required
                      />
                    </div>

                    {/* Email */}

                    <div className={styles.field}>
                      <label htmlFor="email">
                        {t("email")}
                        <span>*</span>
                      </label>

                      <input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(event) =>
                          handleChange(
                            "email",
                            event.target.value
                          )
                        }
                        placeholder={t(
                          "emailPlaceholder"
                        )}
                        required
                      />
                    </div>

                    {/* Mobile */}

                    <div className={styles.field}>
                      <label htmlFor="mobile">
                        {t("mobile")}
                        <span>*</span>
                      </label>

                      <input
                        id="mobile"
                        type="tel"
                        value={formData.mobile}
                        onChange={(event) =>
                          handleChange(
                            "mobile",
                            event.target.value
                          )
                        }
                        placeholder={t(
                          "mobilePlaceholder"
                        )}
                        required
                      />
                    </div>

                    {/* Nationality */}

                    <div className={styles.field}>
                      <label htmlFor="nationality">
                        {t("nationality")}
                        <span>*</span>
                      </label>

                      <div className={styles.selectWrapper}>
                        <select
                          id="nationality"
                          value={formData.nationality}
                          onChange={(event) =>
                            handleChange(
                              "nationality",
                              event.target.value
                            )
                          }
                          required
                        >
                          <option value="">
                            {t("selectNationality")}
                          </option>

                          <option value="uae">
                            {t("nationalities.uae")}
                          </option>

                          <option value="egypt">
                            {t("nationalities.egypt")}
                          </option>

                          <option value="saudi-arabia">
                            {t(
                              "nationalities.saudiArabia"
                            )}
                          </option>

                          <option value="kuwait">
                            {t("nationalities.kuwait")}
                          </option>

                          <option value="qatar">
                            {t("nationalities.qatar")}
                          </option>

                          <option value="bahrain">
                            {t("nationalities.bahrain")}
                          </option>

                          <option value="oman">
                            {t("nationalities.oman")}
                          </option>

                          <option value="other">
                            {t("nationalities.other")}
                          </option>
                        </select>

                        <ChevronDown
                          className={styles.selectArrow}
                          size={18}
                          strokeWidth={1.4}
                        />
                      </div>
                    </div>
                  </div>

                  {/* CAPTCHA */}

                  <div className={styles.captcha}>
                    <div className={styles.captchaBox}>
                      <div className={styles.captchaCheck}>
                        <Check
                          size={13}
                          strokeWidth={2}
                        />
                      </div>

                      <div className={styles.captchaContent}>
                        <span>
                          {t("captchaTitle")}
                        </span>

                        <small>
                          {t("captchaDescription")}
                        </small>
                      </div>

                      <div className={styles.captchaBrand}>
                        <span>{t("captcha")}</span>
                        <small>{t("secure")}</small>
                      </div>
                    </div>
                  </div>

                  {/* Terms */}

                  <label className={styles.terms}>
                    <input
                      type="checkbox"
                      checked={formData.terms}
                      onChange={(event) =>
                        handleChange(
                          "terms",
                          event.target.checked
                        )
                      }
                      required
                    />

                    <span
                      className={styles.customCheckbox}
                    >
                      <Check
                        size={13}
                        strokeWidth={2}
                      />
                    </span>

                    <span className={styles.termsText}>
                      {t("terms")}
                    </span>
                  </label>

                  {/* Submit */}

                  <button
                    type="submit"
                    className={styles.mainButton}
                  >
                    <span className={styles.topKey} />

                    <span className={styles.text}>
                      {t("submit")}
                    </span>

                    <span className={styles.bottomKey1} />

                    <span className={styles.bottomKey2} />
                  </button>
                </form>
              </div>
            ) : (
              <div className={styles.successState}>
                <div className={styles.successIcon}>
                  <Check
                    size={30}
                    strokeWidth={1.3}
                  />
                </div>

                <span className={styles.successEyebrow}>
                  {t("successEyebrow")}
                </span>

                <h2>
                  {t("successTitle")}
                  <br />
                  <span>
                    {t("successTitleHighlight")}
                  </span>
                </h2>

                <p>
                  {t("successDescription")}
                </p>

                <div
                  className={
                    styles.registrationReference
                  }
                >
                  <span>{t("referenceLabel")}</span>

                  <strong>
                    FPA-2026-00124
                  </strong>
                </div>

                <div className={styles.qrPlaceholder}>
                  <div className={styles.qrInner}>
                    {t("qrPlaceholder")}
                  </div>

                  <span>{t("qrLabel")}</span>
                </div>

                <Link
                  href="/events/workshops"
                  className={styles.backToEvents}
                >
                  <span>
                    {t("backToWorkshopsButton")}
                  </span>

                  <ArrowRight
                    size={16}
                    strokeWidth={1.4}
                  />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}