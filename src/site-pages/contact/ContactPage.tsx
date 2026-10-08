"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import styles from "./ContactPage.module.css";

type FormData = {
  name: string;
  subject: string;
  phone: string;
  email: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

const initialFormData: FormData = {
  name: "",
  subject: "",
  phone: "",
  email: "",
  message: "",
};

export default function ContactPage() {
  const [formData, setFormData] =
    useState<FormData>(initialFormData);

  const [errors, setErrors] = useState<FormErrors>({});

  const validateField = (
    field: keyof FormData,
    value: string
  ): string => {
    const trimmedValue = value.trim();

    switch (field) {
      case "name":
        if (!trimmedValue) {
          return "Please enter your name.";
        }

        if (trimmedValue.length < 2) {
          return "Name must be at least 2 characters.";
        }

        if (trimmedValue.length > 100) {
          return "Name must not exceed 100 characters.";
        }

        if (!/^[\p{L}\s'-]+$/u.test(trimmedValue)) {
          return "Please enter a valid name.";
        }

        return "";

      case "subject":
        if (!trimmedValue) {
          return "Please enter a subject.";
        }

        if (trimmedValue.length < 3) {
          return "Subject must be at least 3 characters.";
        }

        if (trimmedValue.length > 150) {
          return "Subject must not exceed 150 characters.";
        }

        return "";

      case "phone": {
        if (!trimmedValue) {
          return "Please enter your phone number.";
        }

        const digitsOnly = trimmedValue.replace(/\D/g, "");

        if (digitsOnly.length < 7) {
          return "Phone number must contain at least 7 digits.";
        }

        if (digitsOnly.length > 20) {
          return "Phone number must not exceed 20 digits.";
        }

        if (!/^[+\d\s().-]+$/.test(trimmedValue)) {
          return "Please enter a valid phone number.";
        }

        return "";
      }

      case "email":
        if (!trimmedValue) {
          return "Please enter your email address.";
        }

        if (
          !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(
            trimmedValue
          )
        ) {
          return "Please enter a valid email address.";
        }

        return "";

      case "message":
        if (!trimmedValue) {
          return "Please enter your message.";
        }

        if (trimmedValue.length < 10) {
          return "Message must be at least 10 characters.";
        }

        if (trimmedValue.length > 2000) {
          return "Message must not exceed 2000 characters.";
        }

        return "";

      default:
        return "";
    }
  };

  const handleChange = (
    field: keyof FormData,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (errors[field]) {
      const error = validateField(field, value);

      setErrors((previous) => ({
        ...previous,
        [field]: error || undefined,
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    (
      Object.keys(formData) as Array<keyof FormData>
    ).forEach((field) => {
      const error = validateField(
        field,
        formData[field]
      );

      if (error) {
        newErrors[field] = error;
      }
    });

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const isValid = validateForm();

    if (!isValid) {
      return;
    }

    // API integration will be added here later.
    console.log("Contact form:", formData);
  };

  return (
    <main className={styles.page}>
      {/* =====================================================
          PAGE HEADER
          ===================================================== */}

      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />

              <span>
                WE&apos;D LOVE TO HEAR FROM YOU
              </span>
            </div>

            <h1>Contact Us</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">Home</Link>

              <span>/</span>

              <span>Contact Us</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          INTRO
          ===================================================== */}

      <section className={styles.intro}>
        <div className={styles.introInner}>
          <div className={styles.sectionHeading}>
            <span>LET&apos;S START</span>

            <h2>A CONVERSATION</h2>
          </div>
        </div>
      </section>

      {/* =====================================================
          CONTACT AREA
          ===================================================== */}

      <section className={styles.contactSection}>
        <div className={styles.contactInner}>
          {/* =================================================
              CONTACT DETAILS
              ================================================= */}

          <div className={styles.contactDetails}>
            <div className={styles.sectionHeader}>
              <span>01</span>

              <i />

              <span>GET IN TOUCH</span>
            </div>

            <div className={styles.detailsList}>
              {/* EMAIL */}

              <div className={styles.detailItem}>
                <div className={styles.detailIcon}>
                  <Mail
                    size={18}
                    strokeWidth={1.3}
                  />
                </div>

                <div>
                  <span>EMAIL</span>

                  <a href="mailto:info@fujphotoaward.ae">
                    info@fujphotoaward.ae
                  </a>
                </div>
              </div>

              {/* PHONE */}

              <div className={styles.detailItem}>
                <div className={styles.detailIcon}>
                  <Phone
                    size={18}
                    strokeWidth={1.3}
                  />
                </div>

                <div>
                  <span>PHONE</span>

                  <a href="tel:+971000000000">
                    +971 XX XXX XXXX
                  </a>
                </div>
              </div>

              {/* LOCATION */}

              <div className={styles.detailItem}>
                <div className={styles.detailIcon}>
                  <MapPin
                    size={18}
                    strokeWidth={1.3}
                  />
                </div>

                <div>
                  <span>LOCATION</span>

                  <p>
                    Fujairah - United Arab Emirates
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* =================================================
              CONTACT FORM
              ================================================= */}

          <div className={styles.formWrapper}>
            <form
              id="contact-form"
              className={styles.form}
              noValidate
              onSubmit={handleSubmit}
            >
              {/* NAME + SUBJECT */}

              <div className={styles.formRow}>
                <div
                  className={`${styles.field} ${
                    errors.name
                      ? styles.fieldError
                      : ""
                  }`}
                >
                  <label htmlFor="name">
                    YOUR NAME
                  </label>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    placeholder="Enter your name"
                    maxLength={100}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={
                      errors.name
                        ? "name-error"
                        : undefined
                    }
                    onChange={(event) =>
                      handleChange(
                        "name",
                        event.target.value
                      )
                    }
                  />

                  {errors.name && (
                    <span
                      id="name-error"
                      className={styles.errorMessage}
                    >
                      {errors.name}
                    </span>
                  )}
                </div>

                <div
                  className={`${styles.field} ${
                    errors.subject
                      ? styles.fieldError
                      : ""
                  }`}
                >
                  <label htmlFor="subject">
                    SUBJECT
                  </label>

                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    value={formData.subject}
                    placeholder="What is this about?"
                    maxLength={150}
                    aria-invalid={Boolean(
                      errors.subject
                    )}
                    aria-describedby={
                      errors.subject
                        ? "subject-error"
                        : undefined
                    }
                    onChange={(event) =>
                      handleChange(
                        "subject",
                        event.target.value
                      )
                    }
                  />

                  {errors.subject && (
                    <span
                      id="subject-error"
                      className={styles.errorMessage}
                    >
                      {errors.subject}
                    </span>
                  )}
                </div>
              </div>

              {/* PHONE + EMAIL */}

              <div className={styles.formRow}>
                <div
                  className={`${styles.field} ${
                    errors.phone
                      ? styles.fieldError
                      : ""
                  }`}
                >
                  <label htmlFor="phone">
                    PHONE NUMBER
                  </label>

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    placeholder="Enter your phone number"
                    maxLength={25}
                    inputMode="tel"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone
                        ? "phone-error"
                        : undefined
                    }
                    onChange={(event) =>
                      handleChange(
                        "phone",
                        event.target.value
                      )
                    }
                  />

                  {errors.phone && (
                    <span
                      id="phone-error"
                      className={styles.errorMessage}
                    >
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div
                  className={`${styles.field} ${
                    errors.email
                      ? styles.fieldError
                      : ""
                  }`}
                >
                  <label htmlFor="email">
                    EMAIL ADDRESS
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    placeholder="Enter your email address"
                    maxLength={150}
                    autoComplete="email"
                    aria-invalid={Boolean(
                      errors.email
                    )}
                    aria-describedby={
                      errors.email
                        ? "email-error"
                        : undefined
                    }
                    onChange={(event) =>
                      handleChange(
                        "email",
                        event.target.value
                      )
                    }
                  />

                  {errors.email && (
                    <span
                      id="email-error"
                      className={styles.errorMessage}
                    >
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              {/* MESSAGE */}

              <div
                className={`${styles.field} ${
                  errors.message
                    ? styles.fieldError
                    : ""
                }`}
              >
                <label htmlFor="message">
                  MESSAGE
                </label>

                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  placeholder="Write your message..."
                  rows={5}
                  maxLength={2000}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message
                      ? "message-error"
                      : undefined
                  }
                  onChange={(event) =>
                    handleChange(
                      "message",
                      event.target.value
                    )
                  }
                />

                {errors.message && (
                  <span
                    id="message-error"
                    className={styles.errorMessage}
                  >
                    {errors.message}
                  </span>
                )}
              </div>

              {/* FORM FOOTER */}

              <div className={styles.formFooter}>
                <span>
                  We&apos;ll get back to you as soon as
                  possible.
                </span>

                <button
                  type="submit"
                  className={styles.mainButton}
                >
                  <span
                    className={styles.topKey}
                  />

                  <span className={styles.text}>
                    SEND MESSAGE
                  </span>

                  <span
                    className={styles.bottomKey1}
                  />

                  <span
                    className={styles.bottomKey2}
                  />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* =====================================================
          LOCATION
          ===================================================== */}

      <section className={styles.locationSection}>
        <div className={styles.locationInner}>
          <div className={styles.locationContent}>
            <div className={styles.sectionHeader}>
              <span>02</span>

              <i />

              <span>FIND US</span>
            </div>

            <h2>
              FUJAIRAH,
              <br />
              UAE.
            </h2>

            <p>
              Visit us in the heart of Fujairah.
            </p>
          </div>

          <div className={styles.mapWrapper}>
            <iframe
              src="https://www.google.com/maps?q=Fujairah%2C%20United%20Arab%20Emirates&output=embed"
              title="Fujairah Photography Award location"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </main>
  );
}
