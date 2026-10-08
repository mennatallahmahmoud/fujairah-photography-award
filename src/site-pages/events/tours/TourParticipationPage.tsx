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
  Clock3,
} from "lucide-react";
import { useState } from "react";

import { getTourById } from "./roundsData";
import styles from "../RegisterEventPage.module.css";

type TourParticipationPageProps = {
  tourId: string;
};

export default function TourParticipationPage({
  tourId,
}: TourParticipationPageProps) {
  const [submitted, setSubmitted] = useState(false);

  const tour = getTourById(tourId);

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

  if (!tour) {
    return (
      <main className={styles.page}>
        <section className={styles.emptyState}>
          <span>TOUR NOT FOUND</span>

          <h1>
            Participation is
            <br />
            unavailable.
          </h1>

          <Link href="/events/rounds">
            <span>BACK TO rounds</span>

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
              <span>BE PART OF THE EXPERIENCE</span>
            </div>

            <h1>Participate</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">Home</Link>

              <span>/</span>

              <Link href="/events/rounds">
                rounds
              </Link>

              <span>/</span>

              <Link
                href={`/events/rounds/${tour.id}`}
              >
                {tour.title}
              </Link>

              <span>/</span>

              <span>Participate</span>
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
              TOUR INFORMATION
          ================================================= */}

          <aside className={styles.eventInfo}>
            <div className={styles.eventImage}>
              <Image
                src={tour.image}
                alt={tour.title}
                fill
                sizes="(max-width: 1050px) 100vw, 45vw"
                className={styles.eventImageElement}
              />
            </div>

            <div className={styles.eventOverlay} />

            <div className={styles.eventContent}>
              <h2>{tour.title}</h2>

              <p className={styles.eventDescription}>
                {tour.description}
              </p>

              <div className={styles.eventMeta}>
                {/* DATE */}

                <div className={styles.metaItem}>
                  <div className={styles.metaIcon}>
                    <CalendarDays
                      size={19}
                      strokeWidth={1.35}
                    />
                  </div>

                  <div className={styles.metaContent}>
                    <span>DATE</span>

                    <strong>
                      {tour.date}
                    </strong>
                  </div>
                </div>

                {/* TIME */}

                <div className={styles.metaItem}>
                  <div className={styles.metaIcon}>
                    <Clock3
                      size={19}
                      strokeWidth={1.35}
                    />
                  </div>

                  <div className={styles.metaContent}>
                    <span>TIME</span>

                    <strong>
                      {tour.time}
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
                    <span>LOCATION</span>

                    <strong>
                      {tour.location}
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
                    <span>PARTICIPATION</span>

                    <strong>
                      {tour.participation}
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
                  <p>YOUR DETAILS</p>

                  <h2>Participation Form</h2>

                  <span>
                    Please complete the information below to
                    confirm your participation.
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
                        Full Name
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
                        placeholder="Enter your full name"
                        required
                      />
                    </div>

                    {/* Email */}

                    <div className={styles.field}>
                      <label htmlFor="email">
                        Email Address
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
                        placeholder="Enter your email address"
                        required
                      />
                    </div>

                    {/* Mobile */}

                    <div className={styles.field}>
                      <label htmlFor="mobile">
                        Mobile Number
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
                        placeholder="Enter your mobile number"
                        required
                      />
                    </div>

                    {/* Nationality */}

                    <div className={styles.field}>
                      <label htmlFor="nationality">
                        Nationality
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
                            Select nationality
                          </option>

                          <option value="uae">
                            United Arab Emirates
                          </option>

                          <option value="egypt">
                            Egypt
                          </option>

                          <option value="saudi-arabia">
                            Saudi Arabia
                          </option>

                          <option value="kuwait">
                            Kuwait
                          </option>

                          <option value="qatar">
                            Qatar
                          </option>

                          <option value="bahrain">
                            Bahrain
                          </option>

                          <option value="oman">
                            Oman
                          </option>

                          <option value="other">
                            Other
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
                          VERIFY YOUR PARTICIPATION
                        </span>

                        <small>
                          CAPTCHA verification will be connected
                          before the form is submitted.
                        </small>
                      </div>

                      <div className={styles.captchaBrand}>
                        <span>CAPTCHA</span>
                        <small>SECURE</small>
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
                      I agree to the tour participation
                      terms and conditions.
                    </span>
                  </label>

                  {/* Submit */}

                  <button
                    type="submit"
                    className={styles.mainButton}
                  >
                    <span className={styles.topKey} />

                    <span className={styles.text}>
                      PARTICIPATE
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
                  PARTICIPATION CONFIRMED
                </span>

                <h2>
                  You&apos;re
                  <br />
                  <span>Confirmed.</span>
                </h2>

                <p>
                  Your participation has been successfully
                  confirmed. A confirmation message with your
                  participation details and QR code will be
                  sent to your mobile number.
                </p>

                <div
                  className={
                    styles.registrationReference
                  }
                >
                  <span>PARTICIPATION NUMBER</span>

                  <strong>
                    FPA-2026-00124
                  </strong>
                </div>

                <div className={styles.qrPlaceholder}>
                  <div className={styles.qrInner}>
                    QR
                  </div>

                  <span>
                    YOUR PARTICIPATION QR CODE
                  </span>
                </div>

                <Link
                  href="/events/rounds"
                  className={styles.backToEvents}
                >
                  <span>BACK TO rounds</span>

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