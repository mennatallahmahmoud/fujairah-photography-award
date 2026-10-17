"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Check, ChevronDown } from "lucide-react";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import {
  getParticipationFormDataRequest,
  submitParticipationRequest,
  type ParticipationFormData,
  type ParticipationPayload,
} from "@/services/dashboard/participation";

import styles from "./ParticipationPage.module.css";

type Locale = "en" | "ar";

type FieldName =
  | "country"
  | "city"
  | "address"
  | "t_id"
  | "is_part"
  | "amateur"
  | "pic1"
  | "pic2"
  | "pic3"
  | "profile_pic"
  | "dec_file"
  | "declaration"
  | "terms";

type FormValues = {
  country: string;
  city: string;
  address: string;
  t_id: string;
  is_part: "" | "yes" | "no";
  amateur: "" | "yes" | "no";
  declaration: boolean;
  terms: boolean;
};

type UploadName = "pic1" | "pic2" | "pic3" | "profile_pic" | "dec_file";

type Uploads = Record<UploadName, File | null>;

type TranslationMessages = typeof enMessages.dashboard.participation;

type SelectOption = {
  value: string;
  label: string;
  detail?: string;
};

type CustomSelectProps = {
  id: string;
  value: string;
  options: SelectOption[];
  placeholder: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
};

const initialValues: FormValues = {
  country: "",
  city: "",
  address: "",
  t_id: "",
  is_part: "",
  amateur: "",
  declaration: false,
  terms: false,
};

const initialUploads: Uploads = {
  pic1: null,
  pic2: null,
  pic3: null,
  profile_pic: null,
  dec_file: null,
};

function CustomSelect({
  id,
  value,
  options,
  placeholder,
  onChange,
  error,
  disabled = false,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className={`${styles.customSelect} ${
        isOpen ? styles.customSelectOpen : ""
      }`}
    >
      <button
        id={id}
        type="button"
        className={`${styles.selectTrigger} ${
          error ? styles.selectTriggerError : ""
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-menu`}
        aria-labelledby={`${id}-label`}
        onClick={() => setIsOpen((previous) => !previous)}
        disabled={disabled}
      >
        <span
          className={`${styles.selectValue} ${
            !selectedOption ? styles.selectPlaceholder : ""
          }`}
        >
          {selectedOption?.label ?? placeholder}
        </span>

        <ChevronDown
          size={16}
          className={`${styles.selectArrow} ${
            isOpen ? styles.selectArrowOpen : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id={`${id}-menu`}
          className={styles.selectMenu}
          role="listbox"
          aria-labelledby={`${id}-label`}
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`${styles.selectOption} ${
                value === option.value ? styles.selectOptionActive : ""
              }`}
              role="option"
              aria-selected={value === option.value}
              onClick={() => {
                onChange(option.value);
                setIsOpen(false);
              }}
            >
              <span>{option.label}</span>

              {option.detail && (
                <span className={styles.optionDetail}>{option.detail}</span>
              )}

              {value === option.value && (
                <Check
                  className={styles.optionCheck}
                  size={15}
                  aria-hidden="true"
                />
              )}
            </button>
          ))}
        </div>
      )}

      {error && <p className={styles.fieldError}>{error}</p>}
    </div>
  );
}

export default function ParticipationPage() {
  const router = useRouter();
  const currentLocale = useLocale();
  const locale: Locale = currentLocale === "ar" ? "ar" : "en";

  const t: TranslationMessages =
    locale === "ar"
      ? arMessages.dashboard.participation
      : enMessages.dashboard.participation;

  const [formData, setFormData] = useState<ParticipationFormData | null>(null);
  const [values, setValues] = useState<FormValues>(initialValues);
  const [uploads, setUploads] = useState<Uploads>(initialUploads);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!pageError && !successMessage) return;

    const timeoutId = window.setTimeout(() => {
      setPageError("");
      setSuccessMessage("");
    }, 3000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [pageError, successMessage]);

  useEffect(() => {
    let cancelled = false;

    async function loadFormData() {
      const accessToken = sessionStorage.getItem("fpa_access_token");

      if (!accessToken) {
        router.replace("/login");
        return;
      }

      try {
        const result = await getParticipationFormDataRequest(
          accessToken,
          locale,
        );

        if (cancelled) return;

        if (result.status === 401 || result.status === 403) {
          setPageError(
            result.data && "message" in result.data
              ? String(result.data.message || t.loadError)
              : t.loadError,
          );
          return;
        }

        if (!result.ok) {
          setPageError(
            "message" in result.data && result.data.message
              ? String(result.data.message)
              : t.loadError,
          );
          return;
        }

        if (
          !Array.isArray(result.data.countries) ||
          !Array.isArray(result.data.topics)
        ) {
          setPageError(t.loadError);
          return;
        }

        setFormData({
          countries: result.data.countries,
          topics: result.data.topics,
        });
      } catch {
        if (!cancelled) {
          setPageError(t.networkError);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadFormData();

    return () => {
      cancelled = true;
    };
  }, [locale, router, t.loadError, t.networkError]);

  function updateValue<K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setPageError("");
    setSuccessMessage("");
  }

  function handleUpload(
    field: UploadName,
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0] ?? null;

    setUploads((previous) => ({ ...previous, [field]: file }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
    setPageError("");
    setSuccessMessage("");
  }

  function validate(): boolean {
    const nextErrors: Partial<Record<FieldName, string>> = {};

    if (!values.country) nextErrors.country = t.required;
    if (!values.city.trim()) nextErrors.city = t.required;
    if (!values.address.trim()) nextErrors.address = t.required;
    if (!values.t_id) nextErrors.t_id = t.required;
    if (!values.is_part) nextErrors.is_part = t.required;
    if (!values.amateur) nextErrors.amateur = t.required;

    if (!uploads.pic1) nextErrors.pic1 = t.required;
    if (!uploads.pic2) nextErrors.pic2 = t.required;
    if (!uploads.pic3) nextErrors.pic3 = t.required;
    if (!uploads.profile_pic) nextErrors.profile_pic = t.required;
    if (!uploads.dec_file) nextErrors.dec_file = t.required;

    if (!values.declaration) {
      nextErrors.declaration = t.declarationRequired;
    }

    if (!values.terms) {
      nextErrors.terms = t.termsRequired;
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPageError("");
    setSuccessMessage("");

    if (!validate()) return;

    const accessToken = sessionStorage.getItem("fpa_access_token");

    if (!accessToken) {
      router.replace("/login");
      return;
    }

    const payload: ParticipationPayload = {
      country: Number(values.country),
      city: values.city.trim(),
      address: values.address.trim(),
      t_id: Number(values.t_id),
      is_part: values.is_part as "yes" | "no",
      amateur: values.amateur as "yes" | "no",
      pic1: uploads.pic1!,
      pic2: uploads.pic2!,
      pic3: uploads.pic3!,
      profile_pic: uploads.profile_pic!,
      dec_file: uploads.dec_file!,
      declaration: true,
      terms: true,
    };

    setSubmitting(true);

    try {
      const result = await submitParticipationRequest(
        payload,
        accessToken,
        locale,
      );

      if (result.status === 401 || result.status === 403) {
        setPageError(result.data.message || t.submitError);
        return;
      }

      if (!result.ok) {
        const apiErrors = result.data.errors;

        if (apiErrors) {
          const nextErrors: Partial<Record<FieldName, string>> = {};

          (Object.keys(apiErrors) as FieldName[]).forEach((key) => {
            const messages = apiErrors[key];

            if (messages?.length) {
              nextErrors[key] = messages[0];
            }
          });

          setErrors((previous) => ({ ...previous, ...nextErrors }));
        }

        setPageError(result.data.message || t.submitError);
        return;
      }

      setSuccessMessage(result.data.message || t.success);
      setErrors({});
    } catch {
      setPageError(t.networkError);
    } finally {
      setSubmitting(false);
    }
  }

  function renderUpload(
    field: UploadName,
    label: string,
    hint: string,
    accept = "image/*",
  ) {
    const file = uploads[field];
    const error = errors[field];

    return (
      <div className={styles.field} key={field}>
        <label className={styles.label} htmlFor={field}>
          {label}
          <span className={styles.requiredMark}>*</span>
        </label>

        <label
          className={`${styles.uploadBox} ${
            error ? styles.uploadError : ""
          }`}
          htmlFor={field}
        >
          <span className={styles.uploadIcon} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>

          <span className={styles.uploadText}>
            <strong>{file ? file.name : t.chooseFile}</strong>
            <small>{file ? t.fileSelected : hint}</small>
          </span>

          <span className={styles.browseButton}>{t.browse}</span>
        </label>

        <input
          className={styles.fileInput}
          id={field}
          name={field}
          type="file"
          accept={accept}
          onChange={(event) => handleUpload(field, event)}
          aria-invalid={Boolean(error)}
        />

        {error && <p className={styles.fieldError}>{error}</p>}
      </div>
    );
  }

  return (
    <main className={styles.page} dir={locale === "ar" ? "rtl" : "ltr"}>
      <div className={styles.container}>
        <header className={styles.pageHeader}>
          <h1 className={styles.title}>{t.title}</h1>
          <p className={styles.description}>{t.description}</p>
        </header>

        {(pageError || successMessage) && (
          <div
            className={`${styles.toast} ${
              pageError ? styles.toastError : styles.toastSuccess
            }`}
            role={pageError ? "alert" : "status"}
            aria-live={pageError ? "assertive" : "polite"}
          >
            <span className={styles.toastIcon} aria-hidden="true">
              {pageError ? "!" : "✓"}
            </span>

            <p>{pageError || successMessage}</p>
          </div>
        )}

        {loading ? (
          <div className={styles.loadingState} role="status">
            <span className={styles.spinner} />
            <p>{t.loading}</p>
          </div>
        ) : formData ? (
          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionNumber}>01</span>
                <div>
                  <h2>{t.personalInfo}</h2>
                  <p>{t.personalInfoDescription}</p>
                </div>
              </div>

              <div className={styles.fieldsGrid}>
                <div className={styles.field}>
                  <label
                    className={styles.label}
                    id="country-label"
                    htmlFor="country"
                  >
                    {t.country}
                    <span className={styles.requiredMark}>*</span>
                  </label>

                  <CustomSelect
                    id="country"
                    value={values.country}
                    placeholder={t.selectCountry}
                    options={formData.countries.map((country) => ({
                      value: String(country.id),
                      label: country.name,
                    }))}
                    onChange={(value) => updateValue("country", value)}
                    error={errors.country}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label} htmlFor="city">
                    {t.city}
                    <span className={styles.requiredMark}>*</span>
                  </label>

                  <input
                    id="city"
                    name="city"
                    type="text"
                    className={`${styles.input} ${
                      errors.city ? styles.inputError : ""
                    }`}
                    value={values.city}
                    onChange={(event) =>
                      updateValue("city", event.target.value)
                    }
                    aria-invalid={Boolean(errors.city)}
                  />

                  {errors.city && (
                    <p className={styles.fieldError}>{errors.city}</p>
                  )}
                </div>

                <div className={`${styles.field} ${styles.fullWidth}`}>
                  <label className={styles.label} htmlFor="address">
                    {t.address}
                    <span className={styles.requiredMark}>*</span>
                  </label>

                  <input
                    id="address"
                    name="address"
                    type="text"
                    className={`${styles.input} ${
                      errors.address ? styles.inputError : ""
                    }`}
                    value={values.address}
                    onChange={(event) =>
                      updateValue("address", event.target.value)
                    }
                    aria-invalid={Boolean(errors.address)}
                  />

                  {errors.address && (
                    <p className={styles.fieldError}>{errors.address}</p>
                  )}
                </div>

                <div className={`${styles.field} ${styles.fullWidth}`}>
                  <label
                    className={styles.label}
                    id="t_id-label"
                    htmlFor="t_id"
                  >
                    {t.topic}
                    <span className={styles.requiredMark}>*</span>
                  </label>

                  <CustomSelect
                    id="t_id"
                    value={values.t_id}
                    placeholder={t.selectTopic}
                    options={formData.topics.map((topic) => ({
                      value: String(topic.id),
                      label: topic.name,
                    }))}
                    onChange={(value) => updateValue("t_id", value)}
                    error={errors.t_id}
                  />
                </div>

                <fieldset className={styles.fieldset}>
                  <legend className={styles.label}>
                    {t.previousParticipation}
                    <span className={styles.requiredMark}>*</span>
                  </legend>

                  <div className={styles.radioGroup}>
                    {(["yes", "no"] as const).map((answer) => (
                      <label className={styles.radioOption} key={answer}>
                        <input
                          type="radio"
                          name="is_part"
                          value={answer}
                          checked={values.is_part === answer}
                          onChange={() => updateValue("is_part", answer)}
                        />
                        <span>{answer === "yes" ? t.yes : t.no}</span>
                      </label>
                    ))}
                  </div>

                  {errors.is_part && (
                    <p className={styles.fieldError}>{errors.is_part}</p>
                  )}
                </fieldset>

                <fieldset className={styles.fieldset}>
                  <legend className={styles.label}>
                    {t.amateur}
                    <span className={styles.requiredMark}>*</span>
                  </legend>

                  <div className={styles.radioGroup}>
                    {(["yes", "no"] as const).map((answer) => (
                      <label className={styles.radioOption} key={answer}>
                        <input
                          type="radio"
                          name="amateur"
                          value={answer}
                          checked={values.amateur === answer}
                          onChange={() => updateValue("amateur", answer)}
                        />
                        <span>{answer === "yes" ? t.yes : t.no}</span>
                      </label>
                    ))}
                  </div>

                  {errors.amateur && (
                    <p className={styles.fieldError}>{errors.amateur}</p>
                  )}
                </fieldset>
              </div>
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionNumber}>02</span>
                <div>
                  <h2>{t.attachments}</h2>
                  <p>{t.attachmentsDescription}</p>
                </div>
              </div>

              <div className={styles.uploadGrid}>
                {renderUpload("pic1", t.pic1, t.imageHint)}
                {renderUpload("pic2", t.pic2, t.imageHint)}
                {renderUpload("pic3", t.pic3, t.imageHint)}
                {renderUpload("profile_pic", t.profilePic, t.imageHint)}
              </div>
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionNumber}>03</span>
                <div>
                  <h2>{t.confirmations}</h2>
                  <p>{t.confirmationsDescription}</p>
                </div>
              </div>

              <div className={styles.declarationCard}>
                <div className={styles.checkboxRow}>
                  <input
                    id="declaration"
                    name="declaration"
                    type="checkbox"
                    checked={values.declaration}
                    onChange={(event) =>
                      updateValue("declaration", event.target.checked)
                    }
                    aria-invalid={Boolean(errors.declaration)}
                  />

                  <label htmlFor="declaration">{t.declarationLabel}</label>
                  <span className={styles.requiredMark}>*</span>
                </div>

                <p className={styles.declarationDescription}>
                  {t.declarationDescription}
                </p>

                {errors.declaration && (
                  <p className={styles.fieldError}>{errors.declaration}</p>
                )}

                {renderUpload(
                  "dec_file",
                  t.declarationFile,
                  t.declarationFileHint,
                )}
              </div>

              <div className={styles.checkboxRow}>
                <input
                  id="terms"
                  name="terms"
                  type="checkbox"
                  checked={values.terms}
                  onChange={(event) =>
                    updateValue("terms", event.target.checked)
                  }
                  aria-invalid={Boolean(errors.terms)}
                />

                <label htmlFor="terms">{t.termsLabel}</label>
                <span className={styles.requiredMark}>*</span>
              </div>

              {errors.terms && (
                <p className={styles.fieldError}>{errors.terms}</p>
              )}
            </section>

            <div className={styles.formFooter}>
              <p className={styles.requiredNote}>
                <span className={styles.requiredMark}>*</span>{" "}
                {t.requiredNote}
              </p>

              <button
                type="submit"
                className={styles.mainButton}
                disabled={submitting}
                aria-busy={submitting}
              >
                <span className={styles.topKey} aria-hidden="true" />

                <span className={styles.buttonText}>
                  {submitting ? t.submitting : t.submit}
                </span>

                <span className={styles.bottomKey1} aria-hidden="true" />
                <span className={styles.bottomKey2} aria-hidden="true" />
              </button>
            </div>
          </form>
        ) : (
          <div className={styles.emptyState}>
            <p>{t.loadError}</p>
          </div>
        )}
      </div>
    </main>
  );
}