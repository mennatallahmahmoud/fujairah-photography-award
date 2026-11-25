
"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock3,
  MapPin,
  Users,
  Check
} from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";

import {
  getEventById,
  participateInEvent,
  type EventItem,
  type EventType,
} from "@/services/site/events";

import styles from "./EventParticipationPage.module.css";

type EventParticipationPageProps = {
  eventId: string;
  eventType: EventType;
};

type FormData = {
  fullName: string;
  email: string;
  mobile: string;
};

type RegistrationResult = {
  message: string;
  data: {
    id: number;
    eventId: number;
  };
};

export default function EventParticipationPage({
  eventId,
  eventType,
}: EventParticipationPageProps) {
  const locale = useLocale();
  const isWorkshop = eventType === "workshop";

  const namespace = "events.participation";
  const translations = useTranslations(namespace as never);
  const t = translations as unknown as (key: string) => string;

  const categoryPath = isWorkshop
    ? "/events/workshops"
    : "/events/rounds";

  const [event, setEvent] = useState<EventItem | null>(null);
  const [isLoadingEvent, setIsLoadingEvent] = useState(true);
  const [eventError, setEventError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [registration, setRegistration] =
    useState<RegistrationResult | null>(null);

  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    mobile: "",
  });

  useEffect(() => {
    let cancelled = false;

    async function loadEvent() {
      setIsLoadingEvent(true);
      setEventError("");
      setEvent(null);

      try {
        const result = await getEventById(
          locale === "ar" ? "ar" : "en",
          eventId,
          eventType,
        );

        if (!cancelled) {
          setEvent(result);
        }
      } catch (error) {
        if (!cancelled) {
          setEventError(
            error instanceof Error
              ? error.message
              : "Failed to load event details.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingEvent(false);
        }
      }
    }

    loadEvent();

    return () => {
      cancelled = true;
    };
  }, [eventId, eventType, locale]);

  function handleChange(
    field: keyof FormData,
    value: string,
  ) {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(
    formEvent: React.FormEvent<HTMLFormElement>,
  ) {
    formEvent.preventDefault();

    if (!event || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const result = await participateInEvent(event.id, {
        name: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.mobile.trim(),
      });

      setRegistration(result);
    } catch  {
      setSubmitError("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoadingEvent) {
    return (
      <main className={styles.page}>
        <section className={styles.emptyState}>
          <span>{t("eyebrow")}</span>
          <h1>{t("pageTitle")}</h1>
        </section>
      </main>
    );
  }

  if (!event) {
    return (
      <main className={styles.page}>
        <section className={styles.emptyState}>
          <span>{t("notFoundLabel")}</span>

          <h1>
            {t("notFoundTitle")}
            <br />
            {t("notFoundDescription")}
          </h1>

          {eventError && (
            <p role="alert">{eventError}</p>
          )}

          <Link href={categoryPath}>
            <span>
              {isWorkshop
                ? t("backToWorkshops")
                : t("backToRounds")}
            </span>

            <ArrowRight size={16} strokeWidth={1.4} />
          </Link>
        </section>
      </main>
    );
  }

  const formattedDate = (value: string | null) => {
    if (!value) return null;

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return new Intl.DateTimeFormat(
      locale === "ar" ? "ar" : "en",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      },
    ).format(date);
  };

  return (
    <main className={styles.page}>
      {/* PAGE HEADER */}

      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            {/* <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t("eyebrow")}</span>
            </div> */}

            <h1>{t("pageTitle")}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t("home")}</Link>
              <span>/</span>

              <Link href={categoryPath}>
                {isWorkshop
                  ? t("workshops")
                  : t("rounds")}
              </Link>

              <span>/</span>


              <Link
                href={
                  isWorkshop
                    ? `/events/workshops/details/?id=${encodeURIComponent(String(event.id))}`
                    : `/events/rounds/details/?id=${encodeURIComponent(String(event.id))}`
                }
              >
                {event.title}
              </Link>


              <span>/</span>
              <span>{t("pageTitle")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* PARTICIPATION */}

      <section className={styles.registrationSection}>
        <div className={styles.registrationGrid}>
          {/* EVENT INFORMATION */}

          <aside className={styles.eventInfo}>
            <div className={styles.eventImage}>
              {event.images?.[0] && (
                <Image
                  src={event.images[0]}
                  alt={event.title}
                  fill
                  sizes="(max-width: 1050px) 100vw, 45vw"
                  className={styles.eventImageElement}
                  unoptimized
                />
              )}
            </div>

            <div className={styles.eventOverlay} />

            <div className={styles.eventContent}>
              <h2>{event.title}</h2>

              {/* Event description temporarily hidden. */}

              <div className={styles.eventMeta}>
                {isWorkshop ? (
                  <>
                    {event.dateFrom && (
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
                            {formattedDate(event.dateFrom)}
                          </strong>
                        </div>
                      </div>
                    )}

                    {event.dateTo && (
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
                            {formattedDate(event.dateTo)}
                          </strong>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {event.dateFrom && (
                      <div className={styles.metaItem}>
                        <div className={styles.metaIcon}>
                          <CalendarDays
                            size={19}
                            strokeWidth={1.35}
                          />
                        </div>

                        <div className={styles.metaContent}>
                          <span>{t("date")}</span>
                          <strong>
                            {formattedDate(event.dateFrom)}
                          </strong>
                        </div>
                      </div>
                    )}

                    {event.eventTime && (
                      <div className={styles.metaItem}>
                        <div className={styles.metaIcon}>
                          <Clock3
                            size={19}
                            strokeWidth={1.35}
                          />
                        </div>

                        <div className={styles.metaContent}>
                          <span>{t("time")}</span>
                          <strong>{event.eventTime}</strong>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {event.place && (
                  <div className={styles.metaItem}>
                    <div className={styles.metaIcon}>
                      <MapPin
                        size={19}
                        strokeWidth={1.35}
                      />
                    </div>

                    <div className={styles.metaContent}>
                      <span>{t("location")}</span>
                      <strong>{event.place}</strong>
                    </div>
                  </div>
                )}

                {event.lecturer && (
                  <div className={styles.metaItem}>
                    <div className={styles.metaIcon}>
                      <Users
                        size={19}
                        strokeWidth={1.35}
                      />
                    </div>

                    <div className={styles.metaContent}>
                      <span>
                        {isWorkshop
                          ? t("lecturer")
                          : t("participation")}
                      </span>

                      <strong>{event.lecturer}</strong>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </aside>

          {/* REGISTRATION FORM / SUCCESS */}

          <div className={styles.formPanel}>
            {!registration ? (
              <div className={styles.formWrapper}>
                <div className={styles.formHeader}>
                  <p>{t("yourDetails")}</p>
                  <h2>{t("formTitle")}</h2>
                  <span>{t("formDescription")}</span>
                </div>

                <form
                  className={styles.form}
                  onSubmit={handleSubmit}
                >
                  <div className={styles.formGrid}>
                    {/* FULL NAME */}

                    <div className={styles.field}>
                      <label htmlFor={`${eventType}-fullName`}>
                        {t("fullName")}
                        <span>*</span>
                      </label>

                      <input
                        id={`${eventType}-fullName`}
                        type="text"
                        autoComplete="name"
                        value={formData.fullName}
                        onChange={(e) =>
                          handleChange("fullName", e.target.value)
                        }
                        placeholder={t("fullNamePlaceholder")}
                        required
                      />
                    </div>

                    {/* EMAIL */}

                    <div className={styles.field}>
                      <label htmlFor={`${eventType}-email`}>
                        {t("email")}
                        <span>*</span>
                      </label>

                      <input
                        id={`${eventType}-email`}
                        type="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={(e) =>
                          handleChange("email", e.target.value)
                        }
                        placeholder={t("emailPlaceholder")}
                        required
                      />
                    </div>

                    {/* MOBILE */}

                    <div className={styles.field}>
                      <label htmlFor={`${eventType}-mobile`}>
                        {t("mobile")}
                        <span>*</span>
                      </label>

                      <input
                        id={`${eventType}-mobile`}
                        type="tel"
                        autoComplete="tel"
                        value={formData.mobile}
                        maxLength={20}
                        onChange={(e) =>
                          handleChange("mobile", e.target.value.slice(0, 20))
                        }
                        placeholder={t("mobilePlaceholder")}
                        required
                      />
                    </div>

                    {/*
                      NATIONALITY — temporarily disabled.
                      Keep this block for when the backend supports it.

                      <div className={styles.field}>
                        <label htmlFor={`${eventType}-nationality`}>
                          {t("nationality")}
                          <span>*</span>
                        </label>

                        <div className={styles.selectWrapper}>
                          <select
                            id={`${eventType}-nationality`}
                            value={formData.nationality}
                            onChange={(e) =>
                              handleChange("nationality", e.target.value)
                            }
                            required
                          >
                            <option value="">
                              {t("selectNationality")}
                            </option>
                            <option value="uae">{t("nationalities.uae")}</option>
                            <option value="egypt">{t("nationalities.egypt")}</option>
                            <option value="saudi-arabia">
                              {t("nationalities.saudiArabia")}
                            </option>
                            <option value="kuwait">{t("nationalities.kuwait")}</option>
                            <option value="qatar">{t("nationalities.qatar")}</option>
                            <option value="bahrain">{t("nationalities.bahrain")}</option>
                            <option value="oman">{t("nationalities.oman")}</option>
                            <option value="other">{t("nationalities.other")}</option>
                          </select>

                          <ChevronDown
                            className={styles.selectArrow}
                            size={18}
                            strokeWidth={1.4}
                          />
                        </div>
                      </div>
                    */}
                  </div>

                  {/*
                    CAPTCHA — temporarily disabled.
                    The current CAPTCHA is visual only and does not perform
                    real verification.

                    <div className={styles.captcha}>
                      <div className={styles.captchaBox}>
                        <div className={styles.captchaCheck}>
                          <Check size={13} strokeWidth={2} />
                        </div>

                        <div className={styles.captchaContent}>
                          <span>{t("captchaTitle")}</span>
                          <small>{t("captchaDescription")}</small>
                        </div>

                        <div className={styles.captchaBrand}>
                          <span>{t("captcha")}</span>
                          <small>{t("secure")}</small>
                        </div>
                      </div>
                    </div>
                  */}

                  {/*
                    TERMS — temporarily disabled until required by the backend
                    or product requirements.

                    <label className={styles.terms}>
                      <input
                        type="checkbox"
                        checked={formData.terms}
                        onChange={(e) =>
                          handleChange("terms", e.target.checked)
                        }
                        required
                      />

                      <span className={styles.customCheckbox}>
                        <Check size={13} strokeWidth={2} />
                      </span>

                      <span className={styles.termsText}>
                        {t("terms")}
                      </span>
                    </label>
                  */}

                  {/* API ERROR */}

                  {submitError && (
                    <p role="alert" aria-live="polite">
                      {t("submitError")}
                    </p>
                  )}

                  {/* SUBMIT */}

                  <button
                    type="submit"
                    className={styles.mainButton}
                    disabled={isSubmitting}
                  >
                    <span className={styles.topKey} />

                    <span className={styles.text}>
                      {isSubmitting
                        ? t("submitting")
                        : t("submit")}
                    </span>

                    <span className={styles.bottomKey1} />
                    <span className={styles.bottomKey2} />
                  </button>
                </form>
              </div>
            ) : (
              <div className={styles.successState}>
                <div className={styles.successHeader}>
                  <div className={styles.successIcon}>
                    <Check size={30} strokeWidth={1.3} />
                  </div>

                  <div className={styles.successHeading}>
                    <span className={styles.successEyebrow}>
                      {t("successEyebrow")}
                    </span>

                    <h2>
                      {t("successTitle")}
                      <br />
                      <span>{t("successTitleHighlight")}</span>
                    </h2>
                  </div>
                </div>

                <p>{t("successDescription")}</p>

                <div className={styles.registrationDetails}>
                  <div className={styles.registrationReference}>
                    <span>{t("referenceLabel")}</span>
                    <strong>{registration.data.id}</strong>
                  </div>

                  <div className={styles.registrationReference}>
                    <span>{t("eventIdLabel")}</span>
                    <strong>{registration.data.eventId}</strong>
                  </div>
                </div>

                <Link href={categoryPath} className={styles.backToEvents}>
                  <span>
                    {isWorkshop
                      ? t("backToWorkshopsButton")
                      : t("backToRoundsButton")}
                  </span>

                  <ArrowRight size={16} strokeWidth={1.4} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
