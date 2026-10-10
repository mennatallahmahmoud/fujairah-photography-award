// "use client";

// import { useState, type FormEvent } from "react";
// import Link from "next/link";
// import { Mail, MapPin, Phone } from "lucide-react";
// import styles from "./ContactPage.module.css";

// type FormData = {
//   name: string;
//   subject: string;
//   phone: string;
//   email: string;
//   message: string;
// };

// type FormErrors = Partial<Record<keyof FormData, string>>;

// const initialFormData: FormData = {
//   name: "",
//   subject: "",
//   phone: "",
//   email: "",
//   message: "",
// };

// export default function ContactPage() {
//   const [formData, setFormData] =
//     useState<FormData>(initialFormData);

//   const [errors, setErrors] = useState<FormErrors>({});

//   const validateField = (
//     field: keyof FormData,
//     value: string
//   ): string => {
//     const trimmedValue = value.trim();

//     switch (field) {
//       case "name":
//         if (!trimmedValue) {
//           return "Please enter your name.";
//         }

//         if (trimmedValue.length < 2) {
//           return "Name must be at least 2 characters.";
//         }

//         if (trimmedValue.length > 100) {
//           return "Name must not exceed 100 characters.";
//         }

//         if (!/^[\p{L}\s'-]+$/u.test(trimmedValue)) {
//           return "Please enter a valid name.";
//         }

//         return "";

//       case "subject":
//         if (!trimmedValue) {
//           return "Please enter a subject.";
//         }

//         if (trimmedValue.length < 3) {
//           return "Subject must be at least 3 characters.";
//         }

//         if (trimmedValue.length > 150) {
//           return "Subject must not exceed 150 characters.";
//         }

//         return "";

//       case "phone": {
//         if (!trimmedValue) {
//           return "Please enter your phone number.";
//         }

//         const digitsOnly = trimmedValue.replace(/\D/g, "");

//         if (digitsOnly.length < 7) {
//           return "Phone number must contain at least 7 digits.";
//         }

//         if (digitsOnly.length > 20) {
//           return "Phone number must not exceed 20 digits.";
//         }

//         if (!/^[+\d\s().-]+$/.test(trimmedValue)) {
//           return "Please enter a valid phone number.";
//         }

//         return "";
//       }

//       case "email":
//         if (!trimmedValue) {
//           return "Please enter your email address.";
//         }

//         if (
//           !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(
//             trimmedValue
//           )
//         ) {
//           return "Please enter a valid email address.";
//         }

//         return "";

//       case "message":
//         if (!trimmedValue) {
//           return "Please enter your message.";
//         }

//         if (trimmedValue.length < 10) {
//           return "Message must be at least 10 characters.";
//         }

//         if (trimmedValue.length > 2000) {
//           return "Message must not exceed 2000 characters.";
//         }

//         return "";

//       default:
//         return "";
//     }
//   };

//   const handleChange = (
//     field: keyof FormData,
//     value: string
//   ) => {
//     setFormData((previous) => ({
//       ...previous,
//       [field]: value,
//     }));

//     if (errors[field]) {
//       const error = validateField(field, value);

//       setErrors((previous) => ({
//         ...previous,
//         [field]: error || undefined,
//       }));
//     }
//   };

//   const validateForm = (): boolean => {
//     const newErrors: FormErrors = {};

//     (
//       Object.keys(formData) as Array<keyof FormData>
//     ).forEach((field) => {
//       const error = validateField(
//         field,
//         formData[field]
//       );

//       if (error) {
//         newErrors[field] = error;
//       }
//     });

//     setErrors(newErrors);

//     return Object.keys(newErrors).length === 0;
//   };

//   const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault();

//     const isValid = validateForm();

//     if (!isValid) {
//       return;
//     }

//     // API integration will be added here later.
//     console.log("Contact form:", formData);
//   };

//   return (
//     <main className={styles.page}>
//       {/* =====================================================
//           PAGE HEADER
//           ===================================================== */}

//       <section className={styles.pageHeader}>
//         <div className={styles.headerPattern} />

//         <div className={styles.headerInner}>
//           <div className={styles.headerContent}>
//             <div className={styles.eyebrow}>
//               <span className={styles.eyebrowLine} />

//               <span>
//                 WE&apos;D LOVE TO HEAR FROM YOU
//               </span>
//             </div>

//             <h1>Contact Us</h1>

//             <div className={styles.breadcrumb}>
//               <Link href="/">Home</Link>

//               <span>/</span>

//               <span>Contact Us</span>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* =====================================================
//           INTRO
//           ===================================================== */}

//       <section className={styles.intro}>
//         <div className={styles.introInner}>
//           <div className={styles.sectionHeading}>
//             <span>LET&apos;S START</span>

//             <h2>A CONVERSATION</h2>
//           </div>
//         </div>
//       </section>

//       {/* =====================================================
//           CONTACT AREA
//           ===================================================== */}

//       <section className={styles.contactSection}>
//         <div className={styles.contactInner}>
//           {/* =================================================
//               CONTACT DETAILS
//               ================================================= */}

//           <div className={styles.contactDetails}>
//             <div className={styles.sectionHeader}>
//               <span>01</span>

//               <i />

//               <span>GET IN TOUCH</span>
//             </div>

//             <div className={styles.detailsList}>
//               {/* EMAIL */}

//               <div className={styles.detailItem}>
//                 <div className={styles.detailIcon}>
//                   <Mail
//                     size={18}
//                     strokeWidth={1.3}
//                   />
//                 </div>

//                 <div>
//                   <span>EMAIL</span>

//                   <a href="mailto:info@fujphotoaward.ae">
//                     info@fujphotoaward.ae
//                   </a>
//                 </div>
//               </div>

//               {/* PHONE */}

//               <div className={styles.detailItem}>
//                 <div className={styles.detailIcon}>
//                   <Phone
//                     size={18}
//                     strokeWidth={1.3}
//                   />
//                 </div>

//                 <div>
//                   <span>PHONE</span>

//                   <a href="tel:+971000000000">
//                     +971 XX XXX XXXX
//                   </a>
//                 </div>
//               </div>

//               {/* LOCATION */}

//               <div className={styles.detailItem}>
//                 <div className={styles.detailIcon}>
//                   <MapPin
//                     size={18}
//                     strokeWidth={1.3}
//                   />
//                 </div>

//                 <div>
//                   <span>LOCATION</span>

//                   <p>
//                     Fujairah - United Arab Emirates
//                   </p>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* =================================================
//               CONTACT FORM
//               ================================================= */}

//           <div className={styles.formWrapper}>
//             <form
//               id="contact-form"
//               className={styles.form}
//               noValidate
//               onSubmit={handleSubmit}
//             >
//               {/* NAME + SUBJECT */}

//               <div className={styles.formRow}>
//                 <div
//                   className={`${styles.field} ${
//                     errors.name
//                       ? styles.fieldError
//                       : ""
//                   }`}
//                 >
//                   <label htmlFor="name">
//                     YOUR NAME
//                   </label>

//                   <input
//                     id="name"
//                     name="name"
//                     type="text"
//                     value={formData.name}
//                     placeholder="Enter your name"
//                     maxLength={100}
//                     autoComplete="name"
//                     aria-invalid={Boolean(errors.name)}
//                     aria-describedby={
//                       errors.name
//                         ? "name-error"
//                         : undefined
//                     }
//                     onChange={(event) =>
//                       handleChange(
//                         "name",
//                         event.target.value
//                       )
//                     }
//                   />

//                   {errors.name && (
//                     <span
//                       id="name-error"
//                       className={styles.errorMessage}
//                     >
//                       {errors.name}
//                     </span>
//                   )}
//                 </div>

//                 <div
//                   className={`${styles.field} ${
//                     errors.subject
//                       ? styles.fieldError
//                       : ""
//                   }`}
//                 >
//                   <label htmlFor="subject">
//                     SUBJECT
//                   </label>

//                   <input
//                     id="subject"
//                     name="subject"
//                     type="text"
//                     value={formData.subject}
//                     placeholder="What is this about?"
//                     maxLength={150}
//                     aria-invalid={Boolean(
//                       errors.subject
//                     )}
//                     aria-describedby={
//                       errors.subject
//                         ? "subject-error"
//                         : undefined
//                     }
//                     onChange={(event) =>
//                       handleChange(
//                         "subject",
//                         event.target.value
//                       )
//                     }
//                   />

//                   {errors.subject && (
//                     <span
//                       id="subject-error"
//                       className={styles.errorMessage}
//                     >
//                       {errors.subject}
//                     </span>
//                   )}
//                 </div>
//               </div>

//               {/* PHONE + EMAIL */}

//               <div className={styles.formRow}>
//                 <div
//                   className={`${styles.field} ${
//                     errors.phone
//                       ? styles.fieldError
//                       : ""
//                   }`}
//                 >
//                   <label htmlFor="phone">
//                     PHONE NUMBER
//                   </label>

//                   <input
//                     id="phone"
//                     name="phone"
//                     type="tel"
//                     value={formData.phone}
//                     placeholder="Enter your phone number"
//                     maxLength={25}
//                     inputMode="tel"
//                     autoComplete="tel"
//                     aria-invalid={Boolean(errors.phone)}
//                     aria-describedby={
//                       errors.phone
//                         ? "phone-error"
//                         : undefined
//                     }
//                     onChange={(event) =>
//                       handleChange(
//                         "phone",
//                         event.target.value
//                       )
//                     }
//                   />

//                   {errors.phone && (
//                     <span
//                       id="phone-error"
//                       className={styles.errorMessage}
//                     >
//                       {errors.phone}
//                     </span>
//                   )}
//                 </div>

//                 <div
//                   className={`${styles.field} ${
//                     errors.email
//                       ? styles.fieldError
//                       : ""
//                   }`}
//                 >
//                   <label htmlFor="email">
//                     EMAIL ADDRESS
//                   </label>

//                   <input
//                     id="email"
//                     name="email"
//                     type="email"
//                     value={formData.email}
//                     placeholder="Enter your email address"
//                     maxLength={150}
//                     autoComplete="email"
//                     aria-invalid={Boolean(
//                       errors.email
//                     )}
//                     aria-describedby={
//                       errors.email
//                         ? "email-error"
//                         : undefined
//                     }
//                     onChange={(event) =>
//                       handleChange(
//                         "email",
//                         event.target.value
//                       )
//                     }
//                   />

//                   {errors.email && (
//                     <span
//                       id="email-error"
//                       className={styles.errorMessage}
//                     >
//                       {errors.email}
//                     </span>
//                   )}
//                 </div>
//               </div>

//               {/* MESSAGE */}

//               <div
//                 className={`${styles.field} ${
//                   errors.message
//                     ? styles.fieldError
//                     : ""
//                 }`}
//               >
//                 <label htmlFor="message">
//                   MESSAGE
//                 </label>

//                 <textarea
//                   id="message"
//                   name="message"
//                   value={formData.message}
//                   placeholder="Write your message..."
//                   rows={5}
//                   maxLength={2000}
//                   aria-invalid={Boolean(errors.message)}
//                   aria-describedby={
//                     errors.message
//                       ? "message-error"
//                       : undefined
//                   }
//                   onChange={(event) =>
//                     handleChange(
//                       "message",
//                       event.target.value
//                     )
//                   }
//                 />

//                 {errors.message && (
//                   <span
//                     id="message-error"
//                     className={styles.errorMessage}
//                   >
//                     {errors.message}
//                   </span>
//                 )}
//               </div>

//               {/* FORM FOOTER */}

//               <div className={styles.formFooter}>
//                 <span>
//                   We&apos;ll get back to you as soon as
//                   possible.
//                 </span>

//                 <button
//                   type="submit"
//                   className={styles.mainButton}
//                 >
//                   <span
//                     className={styles.topKey}
//                   />

//                   <span className={styles.text}>
//                     SEND MESSAGE
//                   </span>

//                   <span
//                     className={styles.bottomKey1}
//                   />

//                   <span
//                     className={styles.bottomKey2}
//                   />
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       </section>

//       {/* =====================================================
//           LOCATION
//           ===================================================== */}

//       <section className={styles.locationSection}>
//         <div className={styles.locationInner}>
//           <div className={styles.locationContent}>
//             <div className={styles.sectionHeader}>
//               <span>02</span>

//               <i />

//               <span>FIND US</span>
//             </div>

//             <h2>
//               FUJAIRAH,
//               <br />
//               UAE.
//             </h2>

//             <p>
//               Visit us in the heart of Fujairah.
//             </p>
//           </div>

//           <div className={styles.mapWrapper}>
//             <iframe
//               src="https://www.google.com/maps?q=Fujairah%2C%20United%20Arab%20Emirates&output=embed"
//               title="Fujairah Photography Award location"
//               loading="lazy"
//               referrerPolicy="no-referrer-when-downgrade"
//             />
//           </div>
//         </div>
//       </section>
//     </main>
//   );
// }



"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, LoaderCircle } from "lucide-react";

import { useLanguage } from "@/components/providers/LanguageProvider";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import { getSettings, type SettingsData } from "@/services/settings";
import {
  sendContactMessage,
  type ContactApiError,
} from "@/services/contact";

import styles from "./ContactPage.module.css";

type FormData = {
  name: string;
  subject: string;
  phone: string;
  email: string;
  message: string;
};

type FormErrors = Partial<Record<keyof FormData, string>>;

type SubmitStatus = "success" | "error" | null;

const initialFormData: FormData = {
  name: "",
  subject: "",
  phone: "",
  email: "",
  message: "",
};

const apiFieldMap: Record<string, keyof FormData> = {
  user_name: "name",
  user_mail: "email",
  subject: "subject",
  phone: "phone",
  message: "message",
};

function getMapEmbedUrl(value: string | null): string {
  if (!value) return "";

  const iframeSrc = value.match(
    /<iframe[^>]*\bsrc=["']([^"']+)["']/i
  )?.[1];

  const url = (iframeSrc || value).trim();

  try {
    const parsedUrl = new URL(url);

    if (
      parsedUrl.protocol !== "https:" ||
      !(
        parsedUrl.hostname === "www.google.com" ||
        parsedUrl.hostname === "google.com"
      ) ||
      !parsedUrl.pathname.startsWith("/maps/embed")
    ) {
      return "";
    }

    return parsedUrl.toString();
  } catch {
    return "";
  }
}

function getRealText(value: string | null | undefined): string {
  const text = value?.trim() ?? "";

  return text && text !== "0" ? text : "";
}

export default function ContactPage() {
  const { locale } = useLanguage();

  const t =
    locale === "ar"
      ? arMessages.contact
      : enMessages.contact;

  const isArabic = locale === "ar";

  const [formData, setFormData] =
    useState<FormData>(initialFormData);

  const [errors, setErrors] = useState<FormErrors>({});
  const [settings, setSettings] = useState<SettingsData | null>(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsError, setSettingsError] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] =
    useState<SubmitStatus>(null);
  const [submitMessage, setSubmitMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      setSettingsLoading(true);
      setSettingsError(false);

      try {
        const result = await getSettings(locale);

        if (active) {
          setSettings(result);
        }
      } catch {
        if (active) {
          setSettingsError(true);
        }
      } finally {
        if (active) {
          setSettingsLoading(false);
        }
      }
    }

    void loadSettings();

    return () => {
      active = false;
    };
  }, [locale]);

  const validateField = useCallback(
    (field: keyof FormData, value: string): string => {
      const trimmedValue = value.trim();

      switch (field) {
        case "name":
          if (!trimmedValue) return t.validation.nameRequired;
          if (trimmedValue.length < 2) {
            return t.validation.nameMin;
          }
          if (trimmedValue.length > 100) {
            return t.validation.nameMax;
          }
          if (!/^[\p{L}\s'-]+$/u.test(trimmedValue)) {
            return t.validation.nameInvalid;
          }
          return "";

        case "subject":
          if (!trimmedValue) return t.validation.subjectRequired;
          if (trimmedValue.length < 3) {
            return t.validation.subjectMin;
          }
          if (trimmedValue.length > 150) {
            return t.validation.subjectMax;
          }
          return "";

        case "phone": {
          if (!trimmedValue) return t.validation.phoneRequired;

          const digitsOnly = trimmedValue.replace(/\D/g, "");

          if (digitsOnly.length < 7) {
            return t.validation.phoneMin;
          }
          if (digitsOnly.length > 20) {
            return t.validation.phoneMax;
          }
          if (!/^[+\d\s().-]+$/.test(trimmedValue)) {
            return t.validation.phoneInvalid;
          }
          return "";
        }

        case "email":
          if (!trimmedValue) return t.validation.emailRequired;
          if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedValue)
          ) {
            return t.validation.emailInvalid;
          }
          return "";

        case "message":
          if (!trimmedValue) return t.validation.messageRequired;
          if (trimmedValue.length < 10) {
            return t.validation.messageMin;
          }
          if (trimmedValue.length > 2000) {
            return t.validation.messageMax;
          }
          return "";

        default:
          return "";
      }
    },
    [t]
  );

  const handleChange = (
    field: keyof FormData,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSubmitStatus(null);
    setSubmitMessage("");

    if (errors[field]) {
      setErrors((previous) => ({
        ...previous,
        [field]: validateField(field, value) || undefined,
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    (Object.keys(formData) as Array<keyof FormData>).forEach(
      (field) => {
        const error = validateField(field, formData[field]);

        if (error) {
          newErrors[field] = error;
        }
      }
    );

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (isSubmitting || !validateForm()) return;

    setIsSubmitting(true);
    setSubmitStatus(null);
    setSubmitMessage("");

    try {
      const result = await sendContactMessage({
        user_name: formData.name.trim(),
        user_mail: formData.email.trim(),
        subject: formData.subject.trim(),
        phone: formData.phone.trim(),
        message: formData.message.trim(),
      });

      setSubmitStatus("success");
      setSubmitMessage(
        isArabic
          ? result.message || t.successMessage
          : t.successMessage
      );

      setFormData(initialFormData);
      setErrors({});
    } catch (caughtError) {
      const error = caughtError as ContactApiError;
      const serverErrors = error.fieldErrors ?? {};
      const mappedErrors: FormErrors = {};

      Object.entries(serverErrors).forEach(([apiField, messages]) => {
        const formField = apiFieldMap[apiField];
        const firstMessage = messages?.[0];

        if (formField && firstMessage) {
          mappedErrors[formField] = firstMessage;
        }
      });

      setErrors((previous) => ({
        ...previous,
        ...mappedErrors,
      }));

      setSubmitStatus("error");

      if (Object.keys(mappedErrors).length > 0) {
        setSubmitMessage(t.validationError);
      } else {
        setSubmitMessage(t.errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const locationParts = [
    getRealText(settings?.location),
    getRealText(settings?.location1),
    getRealText(settings?.location2),
  ].filter(Boolean);

  const locationText = [...new Set(locationParts)].join(", ");

  const mapUrl = getMapEmbedUrl(
    settings?.google_map_url || settings?.map || null
  );

  const contactPhone = getRealText(settings?.phone);
  const contactEmail = getRealText(settings?.email);

  return (
    <main className={styles.page} dir={isArabic ? "rtl" : "ltr"}>
      {/* PAGE HEADER */}
      <section className={styles.pageHeader}>
        <div className={styles.headerPattern} />

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{t.eyebrow}</span>
            </div>

            <h1>{t.title}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{t.home}</Link>
              <span>/</span>
              <span>{t.title}</span>
            </div>
          </div>
        </div>
      </section>

      {/* INTRO */}
      <section className={styles.intro}>
        <div className={styles.introInner}>
          <div className={styles.sectionHeading}>
            <span>{t.introEyebrow}</span>
            <h2>{t.introTitle}</h2>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className={styles.contactSection}>
        <div className={styles.contactInner}>
          <div className={styles.contactDetails}>
            <div className={styles.sectionHeader}>
              <span>01</span>
              <i />
              <span>{t.getInTouch}</span>
            </div>

            <div className={styles.detailsList}>
              <div className={styles.detailItem}>
                <div className={styles.detailIcon}>
                  <Mail size={18} strokeWidth={1.3} />
                </div>

                <div className={styles.detailText}>
                  <span>{t.emailLabel}</span>

                  {settingsLoading ? (
                    <span className={styles.detailSkeleton} />
                  ) : contactEmail ? (
                    <a href={`mailto:${contactEmail}`}>
                      {contactEmail}
                    </a>
                  ) : (
                    <p>{t.notAvailable}</p>
                  )}
                </div>
              </div>

              <div className={styles.detailItem}>
                <div className={styles.detailIcon}>
                  <Phone size={18} strokeWidth={1.3} />
                </div>

                <div className={styles.detailText}>
                  <span>{t.phoneLabel}</span>

                  {settingsLoading ? (
                    <span className={styles.detailSkeleton} />
                  ) : contactPhone ? (
                    <a href={`tel:${contactPhone.replace(/[^\d+]/g, "")}`} dir="ltr">
                      {contactPhone}
                    </a>
                  ) : (
                    <p>{t.notAvailable}</p>
                  )}
                </div>
              </div>

              {locationText && (
                <div className={styles.detailItem}>
                  <div className={styles.detailIcon}>
                    <MapPin size={18} strokeWidth={1.3} />
                  </div>

                  <div className={styles.detailText}>
                    <span>{t.locationLabel}</span>
                    <p>{locationText}</p>
                  </div>
                </div>
              )}

              {settingsError && (
                <p className={styles.settingsNotice}>
                  {t.settingsError}
                </p>
              )}
            </div>
          </div>

          <div className={styles.formWrapper}>
            <form
              id="contact-form"
              className={styles.form}
              noValidate
              onSubmit={handleSubmit}
            >
              <div className={styles.formRow}>
                <div
                  className={`${styles.field} ${
                    errors.name ? styles.fieldError : ""
                  }`}
                >
                  <label htmlFor="name">{t.nameLabel}</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    placeholder={t.namePlaceholder}
                    maxLength={100}
                    autoComplete="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    onChange={(event) =>
                      handleChange("name", event.target.value)
                    }
                  />
                  {errors.name && (
                    <span id="name-error" className={styles.errorMessage}>
                      {errors.name}
                    </span>
                  )}
                </div>

                <div
                  className={`${styles.field} ${
                    errors.subject ? styles.fieldError : ""
                  }`}
                >
                  <label htmlFor="subject">{t.subjectLabel}</label>
                  <input
                    id="subject"
                    name="subject"
                    type="text"
                    value={formData.subject}
                    placeholder={t.subjectPlaceholder}
                    maxLength={150}
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={
                      errors.subject ? "subject-error" : undefined
                    }
                    onChange={(event) =>
                      handleChange("subject", event.target.value)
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

              <div className={styles.formRow}>
                <div
                  className={`${styles.field} ${
                    errors.phone ? styles.fieldError : ""
                  }`}
                >
                  <label htmlFor="phone">{t.phoneFieldLabel}</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    placeholder={t.phonePlaceholder}
                    maxLength={25}
                    inputMode="tel"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                    onChange={(event) =>
                      handleChange("phone", event.target.value)
                    }
                  />
                  {errors.phone && (
                    <span id="phone-error" className={styles.errorMessage}>
                      {errors.phone}
                    </span>
                  )}
                </div>

                <div
                  className={`${styles.field} ${
                    errors.email ? styles.fieldError : ""
                  }`}
                >
                  <label htmlFor="email">{t.emailFieldLabel}</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    placeholder={t.emailPlaceholder}
                    maxLength={150}
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    onChange={(event) =>
                      handleChange("email", event.target.value)
                    }
                  />
                  {errors.email && (
                    <span id="email-error" className={styles.errorMessage}>
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div
                className={`${styles.field} ${
                  errors.message ? styles.fieldError : ""
                }`}
              >
                <label htmlFor="message">{t.messageLabel}</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  placeholder={t.messagePlaceholder}
                  rows={5}
                  maxLength={2000}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={
                    errors.message ? "message-error" : undefined
                  }
                  onChange={(event) =>
                    handleChange("message", event.target.value)
                  }
                />
                {errors.message && (
                  <span id="message-error" className={styles.errorMessage}>
                    {errors.message}
                  </span>
                )}
              </div>

              {submitStatus && (
                <div
                  className={`${styles.formNotice} ${
                    submitStatus === "success"
                      ? styles.formNoticeSuccess
                      : styles.formNoticeError
                  }`}
                  role={submitStatus === "error" ? "alert" : "status"}
                  aria-live="polite"
                >
                  {submitMessage}
                </div>
              )}

              <div className={styles.formFooter}>
                <span>{t.formNote}</span>

                <button
                  type="submit"
                  className={styles.mainButton}
                  disabled={isSubmitting}
                  aria-busy={isSubmitting}
                >
                  <span className={styles.topKey} />
                  <span className={styles.text}>
                    {isSubmitting ? (
                      <>
                        <LoaderCircle
                          size={15}
                          className={styles.submitSpinner}
                        />
                        {t.sending}
                      </>
                    ) : (
                      t.sendMessage
                    )}
                  </span>
                  <span className={styles.bottomKey1} />
                  <span className={styles.bottomKey2} />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* LOCATION */}
      <section className={styles.locationSection}>
        <div className={styles.locationInner}>
          <div className={styles.locationContent}>
            <div className={styles.sectionHeader}>
              <span>02</span>
              <i />
              <span>{t.findUs}</span>
            </div>

            <h2>{t.locationTitle}</h2>
            <p>{locationText || t.locationDescription}</p>
          </div>

          <div className={styles.mapWrapper}>
            {settingsLoading ? (
              <div className={styles.mapSkeleton} />
            ) : mapUrl ? (
              <iframe
                src={mapUrl}
                title={t.mapTitle}
                loading="lazy"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : (
              <div className={styles.mapFallback}>
                <MapPin size={28} strokeWidth={1.2} />
                <p>{t.mapUnavailable}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
