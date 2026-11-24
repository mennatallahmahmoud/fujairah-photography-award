
"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";

import Link from "next/link";

import {
  ArrowDown,
  ArrowUpRight,
  BrainCircuit,
  CalendarDays,
  Check,
  Download,
  FileText,
  Globe2,
  PhoneCall,
  Upload,
  UserRound,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  defaultCountries,
  parseCountry,
} from "react-international-phone";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { getCountriesRequest } from "@/services/dashboard/auth";
import type { ApiCountry } from "@/services/dashboard/auth";
import { registerAIAward } from "@/services/site/aiAward";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import styles from "./AIRegistrationPage.module.css";

type DropdownOption = {
  value: string;
  label: string;
};

type CustomDropdownProps = {
  id: string;
  value: string;
  placeholder: string;
  options: DropdownOption[];
  icon: ReactNode;
  isArabic: boolean;
  error?: string;
  searchPlaceholder: string;
  noResults: string;
  onChange: (value: string) => void;
};

type CountryCodeDropdownProps = {
  id: string;
  value: string;
  placeholder: string;
  isArabic: boolean;
  error?: string;
  searchPlaceholder: string;
  noResults: string;
  onChange: (value: string) => void;
};

type PopupType = "success" | "error";

const callingCountries = defaultCountries.map(parseCountry);

const allowedPassportTypes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];

const maxPassportSize = 5 * 1024 * 1024;
const maxVideoSize = 80 * 1024 * 1024;

/* =========================================================
   Custom Nationality Dropdown
========================================================= */

function CustomDropdown({
  id,
  value,
  placeholder,
  options,
  icon,
  isArabic,
  error,
  searchPlaceholder,
  noResults,
  onChange,
}: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find(
    (option) => option.value === value,
  );

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(search.trim().toLowerCase()),
  );

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearch("");
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        setSearch("");
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (isOpen) searchRef.current?.focus();
  }, [isOpen]);

  return (
    <div
      className={styles.customSelect}
      ref={dropdownRef}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <button
        id={id}
        type="button"
        className={`${styles.selectTrigger} ${
          error ? styles.inputError : ""
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen((current) => !current);
          setSearch("");
        }}
      >
        <span className={styles.selectIcon}>{icon}</span>

        <span
          className={`${styles.selectValue} ${
            !selectedOption ? styles.selectPlaceholder : ""
          }`}
        >
          {selectedOption?.label ?? placeholder}
        </span>

        <ArrowDown
          size={16}
          className={`${styles.selectArrow} ${
            isOpen ? styles.selectArrowOpen : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className={styles.selectMenu}>
          <div className={styles.countryCodeSearchWrap}>
            <input
              ref={searchRef}
              type="search"
              className={styles.countryCodeSearch}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className={styles.countryCodeOptions} role="listbox">
            {filteredOptions.length ? (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={value === option.value}
                  className={`${styles.selectOption} ${
                    value === option.value
                      ? styles.selectOptionActive
                      : ""
                  }`}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                    setSearch("");
                  }}
                >
                  <span>{option.label}</span>

                  {value === option.value && (
                    <Check size={15} className={styles.optionCheck} />
                  )}
                </button>
              ))
            ) : (
              <p className={styles.countryCodeEmpty}>{noResults}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   Country Calling Code Dropdown
========================================================= */

function CountryCodeDropdown({
  id,
  value,
  placeholder,
  isArabic,
  error,
  searchPlaceholder,
  noResults,
  onChange,
}: CountryCodeDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectedCountry = callingCountries.find(
    (country) => country.dialCode === value,
  );

  const normalizedSearch = search
    .trim()
    .toLowerCase()
    .replace(/^\+/, "");

  const filteredCountries = callingCountries.filter(
    (country) =>
      country.name.toLowerCase().includes(normalizedSearch) ||
      country.dialCode.includes(normalizedSearch) ||
      country.iso2.toLowerCase().includes(normalizedSearch),
  );

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearch("");
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        setSearch("");
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (isOpen) searchRef.current?.focus();
  }, [isOpen]);

  return (
    <div
      ref={dropdownRef}
      className={styles.countryCodeSelect}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <button
        id={id}
        type="button"
        className={`${styles.countryCodeTrigger} ${
          error ? styles.inputError : ""
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => {
          setIsOpen((current) => !current);
          setSearch("");
        }}
      >
        <PhoneCall size={16} color="#ee6c4d" />

        <span className={styles.countryCodeSelected}>
          {selectedCountry ? (
            <>
              <span className={styles.countryCodeAbbreviation}>
                {selectedCountry.iso2.toUpperCase()}
              </span>

              <span dir="ltr">+{selectedCountry.dialCode}</span>
            </>
          ) : (
            <span className={styles.countryCodePlaceholder}>
              {placeholder}
            </span>
          )}
        </span>

        <ArrowDown
          size={15}
          className={`${styles.selectArrow} ${
            isOpen ? styles.selectArrowOpen : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className={styles.countryCodeMenu}>
          <div className={styles.countryCodeSearchWrap}>
            <input
              ref={searchRef}
              type="search"
              className={styles.countryCodeSearch}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className={styles.countryCodeOptions} role="listbox">
            {filteredCountries.length ? (
              filteredCountries.map((country, index) => (
                <button
                  key={`${country.iso2}-${country.dialCode}-${index}`}
                  type="button"
                  role="option"
                  aria-selected={value === country.dialCode}
                  className={`${styles.countryCodeOption} ${
                    value === country.dialCode
                      ? styles.countryCodeOptionActive
                      : ""
                  }`}
                  onClick={() => {
                    onChange(country.dialCode);
                    setIsOpen(false);
                    setSearch("");
                  }}
                >
                  <span className={styles.countryCodeAbbreviation}>
                    {country.iso2.toUpperCase()}
                  </span>

                  <span className={styles.countryCodeCountryName}>
                    {country.name}
                  </span>

                  <span className={styles.countryCodeDial} dir="ltr">
                    +{country.dialCode}
                  </span>

                  {value === country.dialCode && <Check size={14} />}
                </button>
              ))
            ) : (
              <p className={styles.countryCodeEmpty}>{noResults}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   AI Registration Page
========================================================= */

export default function AIRegistrationPage() {
  const { locale } = useLanguage();

  const isArabic = locale === "ar";
  const lang = isArabic ? "ar" : "en";

  const t = isArabic
    ? arMessages.auth.register
    : enMessages.auth.register;

  const aiT = isArabic
    ? arMessages.aiRegistration
    : enMessages.aiRegistration;

  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [nationality, setNationality] = useState("");

  const [apiCountries, setApiCountries] = useState<ApiCountry[]>([]);
  const [isLoadingCountries, setIsLoadingCountries] = useState(true);
  const [countriesLoadError, setCountriesLoadError] = useState(false);

  const [countryCode, setCountryCode] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");

  const [passport, setPassport] = useState<File | null>(null);
  const [video, setVideo] = useState<File | null>(null);

  const [declarationFile, setDeclarationFile] = useState<File | null>(null);
  const [declarationAccepted, setDeclarationAccepted] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const declarationInputRef = useRef<HTMLInputElement>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [popup, setPopup] = useState<{
    type: PopupType;
    message: string;
  } | null>(null);

  const videoInputRef = useRef<HTMLInputElement>(null);
  const passportInputRef = useRef<HTMLInputElement>(null);

  /* Popup auto hide */

  useEffect(() => {
    if (!popup) return;

    const timeoutId = window.setTimeout(() => {
      setPopup(null);
    }, 4000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [popup]);

  /* Load countries */

  useEffect(() => {
    let isMounted = true;

    async function loadCountries() {
      setIsLoadingCountries(true);
      setCountriesLoadError(false);

      try {
        const result = await getCountriesRequest();

        if (!result.ok || !Array.isArray(result.data?.data)) {
          throw new Error("Unable to load countries");
        }

        if (isMounted) {
          setApiCountries(result.data.data);
        }
      } catch {
        if (isMounted) {
          setApiCountries([]);
          setCountriesLoadError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoadingCountries(false);
        }
      }
    }

    void loadCountries();

    return () => {
      isMounted = false;
    };
  }, [lang]);

  const nationalityOptions = apiCountries.map((country) => ({
    value: String(country.id),
    label: country.name,
  }));

  const genderOptions = [
    { value: "male", label: isArabic ? "ذكر" : "Male" },
    { value: "female", label: isArabic ? "أنثى" : "Female" },
  ];

  /* Helpers */

  function showPopup(type: PopupType, message?: string) {
    const fallbackMessage =
      type === "success"
        ? aiT.submitSuccessFallback
        : aiT.submitErrorFallback;

    setPopup({
      type,
      message: message?.trim() || fallbackMessage,
    });
  }

  function clearError(field: string) {
    setErrors((current) => {
      const updated = { ...current };
      delete updated[field];
      return updated;
    });

    setPopup(null);
  }

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
    type: "passport" | "video",
  ) {
    const file = event.target.files?.[0] ?? null;

    clearError(type);

    if (!file) return;

    if (type === "passport") {
      if (!allowedPassportTypes.includes(file.type)) {
        setErrors((current) => ({
          ...current,
          passport: aiT.invalidPassportType,
        }));

        event.target.value = "";
        return;
      }

      if (file.size > maxPassportSize) {
        setErrors((current) => ({
          ...current,
          passport: aiT.passportTooLarge,
        }));

        event.target.value = "";
        return;
      }

      setPassport(file);
      return;
    }

    const isMp4 = file.type
      ? file.type === "video/mp4"
      : /\.mp4$/i.test(file.name);

    if (!isMp4) {
      setErrors((current) => ({
        ...current,
        video: aiT.invalidVideo,
      }));

      event.target.value = "";
      return;
    }

    if (file.size > maxVideoSize) {
      setErrors((current) => ({
        ...current,
        video: aiT.videoTooLarge,
      }));

      event.target.value = "";
      return;
    }

    setVideo(file);
  }

  function removeFile(type: "passport" | "video") {
    if (type === "passport") {
      setPassport(null);

      if (passportInputRef.current) {
        passportInputRef.current.value = "";
      }
    } else {
      setVideo(null);

      if (videoInputRef.current) {
        videoInputRef.current.value = "";
      }
    }

    clearError(type);
  }

  function handleDeclarationFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0] ?? null;

    clearError("declarationFile");

    if (!file) return;

    if (file.type !== "application/pdf") {
      setErrors((current) => ({
        ...current,
        declarationFile: aiT.invalidDeclarationFile,
      }));

      event.target.value = "";
      return;
    }

    setDeclarationFile(file);
  }

  function removeDeclarationFile() {
    setDeclarationFile(null);

    if (declarationInputRef.current) {
      declarationInputRef.current.value = "";
    }

    clearError("declarationFile");
  }

  /* Validation */

  function validateForm() {
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim()) {
      nextErrors.fullName = t.required;
    } else if (
      fullName.trim().length < 2 ||
      fullName.trim().length > 100
    ) {
      nextErrors.fullName = t.nameInvalid;
    }

    if (!dob) {
      nextErrors.dob = aiT.dateRequired;
    } else if (dob > new Date().toISOString().slice(0, 10)) {
      nextErrors.dob = aiT.invalidDate;
    }

    if (
      !nationality ||
      !apiCountries.some(
        (country) => String(country.id) === nationality,
      )
    ) {
      nextErrors.nationality = t.nationalityRequired;
    }

    if (isLoadingCountries) {
      nextErrors.nationality = t.nationalityLoading;
    } else if (countriesLoadError) {
      nextErrors.nationality = t.nationalityLoadError;
    }

    if (!countryCode) {
      nextErrors.countryCode = t.countryCodeRequired;
    }

    const countryCodeDigits = countryCode.replace(/\D/g, "");
    const digitsOnlyPhone = phone.replace(/\D/g, "");
    const normalizedPhone = phone.trim().replace(/[^\d+]/g, "");

    if (!phone.trim()) {
      nextErrors.phone = t.phoneRequired;
    } else if (
      countryCodeDigits === "971" &&
      !/^05\d{8}$/.test(digitsOnlyPhone)
    ) {
      nextErrors.phone = t.uaePhoneInvalid;
    } else if (
      countryCodeDigits !== "971" &&
      (!/^\+?\d{7,15}$/.test(normalizedPhone) ||
        digitsOnlyPhone.length < 7 ||
        digitsOnlyPhone.length > 15)
    ) {
      nextErrors.phone = t.phoneInvalid;
    }

    if (!gender) {
      nextErrors.gender = t.genderRequired;
    }

    if (!passport) {
      nextErrors.passport = t.passportRequired;
    }

    if (!video) {
      nextErrors.video = aiT.videoRequired;
    }

    if (!declarationAccepted) {
      nextErrors.declarationAccepted = aiT.declarationRequired;
    }

    if (!declarationFile) {
      nextErrors.declarationFile = aiT.declarationFileRequired;
    }

    if (!termsAccepted) {
      nextErrors.termsAccepted = aiT.termsRequired;
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  /* Submit */

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setPopup(null);

    if (!validateForm()) return;

    const formData = new FormData();

    formData.append("full_name", fullName.trim());
    formData.append("country_code", `+${countryCode}`);
    formData.append("dob", dob);
    formData.append("gender", gender);
    formData.append("nat", nationality);
    formData.append("phone", phone.trim());

    if (passport) {
      formData.append("pass_file", passport);
    }

    if (video) {
      formData.append("video", video);
    }

    if (declarationFile) {
      formData.append("ack_file", declarationFile);
    }

    setIsSubmitting(true);

    try {
      const result = await registerAIAward(formData);

      if (!result.ok) {
        showPopup("error");
        return;
      }

      showPopup("success");

      setFullName("");
      setDob("");
      setNationality("");
      setCountryCode("");
      setPhone("");
      setGender("");
      setPassport(null);
      setVideo(null);
      setErrors({});
      setDeclarationFile(null);
      setDeclarationAccepted(false);
      setTermsAccepted(false);

      if (declarationInputRef.current) {
        declarationInputRef.current.value = "";
      }

      if (passportInputRef.current) {
        passportInputRef.current.value = "";
      }

      if (videoInputRef.current) {
        videoInputRef.current.value = "";
      }
    } catch (error) {
      console.error("AI Award registration error:", error);

      showPopup("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  /* Upload Field */

  function renderUpload(
    type: "passport" | "video",
    file: File | null,
    inputRef: RefObject<HTMLInputElement | null>,
  ) {
    const isPassport = type === "passport";

    const fieldLabel = isPassport ? aiT.passport : aiT.video;
    const inputId = `ai-${type}`;

    return (
      <div className={styles.field}>
        <label htmlFor={inputId}>
          {fieldLabel}
          <span className={styles.requiredMark}>*</span>
        </label>

        <label
          htmlFor={inputId}
          className={`${styles.uploadBox} ${
            errors[type] ? styles.uploadError : ""
          }`}
        >
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={
              isPassport
                ? ".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                : "video/mp4,.mp4"
            }
            onChange={(event) => handleFileChange(event, type)}
          />

          {file ? (
            <>
              <span className={styles.uploadIcon}>
                <FileText size={20} />
              </span>

              <span className={styles.fileDetails}>
                <strong>{file.name}</strong>
                <small>
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </small>
              </span>

              <span className={styles.uploadCheck}>
                <Check size={17} />
              </span>

              <button
                type="button"
                className={styles.removeFile}
                aria-label={aiT.removeFile}
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  removeFile(type);
                }}
              >
                <X size={16} />
              </button>
            </>
          ) : (
            <>
              <span className={styles.uploadIcon}>
                <Upload size={20} />
              </span>

              <span className={styles.fileDetails}>
                <strong>{aiT.chooseFile}</strong>
                <small>
                  {isPassport
                    ? aiT.passportFormats
                    : aiT.videoFormats}
                </small>
              </span>

              <span className={styles.uploadAction}>
                <ArrowUpRight size={17} />
              </span>
            </>
          )}
        </label>

        {errors[type] && (
          <p className={styles.fieldError}>{errors[type]}</p>
        )}
      </div>
    );
  }

  /* Render */

  return (
    <main
      className={styles.aiRegisterPage}
      dir={isArabic ? "rtl" : "ltr"}
    >
      {/* SUCCESS / ERROR TOAST */}
      {popup && (
        <div
          className={`${styles.toast} ${
            popup.type === "success"
              ? styles.toastSuccess
              : styles.toastError
          }`}
          role={popup.type === "error" ? "alert" : "status"}
          aria-live={popup.type === "error" ? "assertive" : "polite"}
        >
          <span className={styles.toastIcon} aria-hidden="true">
            {popup.type === "success" ? (
              <CheckCircle2 size={23} />
            ) : (
              <AlertCircle size={23} />
            )}
          </span>

          <p>{popup.message}</p>
        </div>
      )}

      {/* PAGE HEADER */}
      <section className={styles.pageHeader}>
        <div className={styles.headerPattern}>
          <div className={styles.aiVisual}>
            <div className={styles.aiGlow} />
            <div className={styles.aiGrid} />

            <div className={styles.aiOrbit}>
              <span className={styles.orbitDot} />
            </div>

            <div className={styles.aiOrbitInner} />

            <BrainCircuit className={styles.aiBrain} />

            <span className={`${styles.aiNode} ${styles.nodeOne}`} />
            <span className={`${styles.aiNode} ${styles.nodeTwo}`} />
            <span className={`${styles.aiNode} ${styles.nodeThree}`} />
            <span className={`${styles.aiNode} ${styles.nodeFour}`} />
          </div>
        </div>

        <div className={styles.headerInner}>
          <div className={styles.headerContent}>
            <div className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              <span>{aiT.eyebrow}</span>
            </div>

            <h1>{aiT.title}</h1>

            <div className={styles.breadcrumb}>
              <Link href="/">{aiT.home}</Link>
              <span>/</span>
              <Link href="/ai-award/">{aiT.prevPageTitle}</Link>
              <span>/</span>
              <span>{aiT.title}</span>
            </div>
          </div>
        </div>
      </section>

      {/* REGISTRATION FORM */}
      <section className={styles.registrationSection}>
        <div className={styles.aiRegisterShell}>
          <div className={styles.aiFormPanel}>
            <div className={styles.aiFormInner}>
              <div className={styles.formHeading}>
                <p>{aiT.description}</p>
              </div>

              <form
                className={styles.form}
                onSubmit={handleSubmit}
                noValidate
              >
                {/* Personal Information */}
                <section className={styles.formSection}>
                  <div className={styles.sectionHeading}>
                    <span className={styles.sectionIcon}>
                      <UserRound size={17} />
                    </span>

                    <div>
                      <h2>{aiT.personalInfo}</h2>
                      <p>{aiT.personalInfoDescription}</p>
                    </div>
                  </div>

                  <div className={styles.fieldsGrid}>
                    <div className={styles.firstRowGrid}>
                      {/* ROW 1 - Full Name */}
                      <div className={styles.field}>
                        <label htmlFor="ai-full-name">
                          {t.name}
                          <span className={styles.requiredMark}>*</span>
                        </label>

                        <div
                          className={`${styles.inputWrap} ${
                            errors.fullName ? styles.inputError : ""
                          }`}
                        >
                          <UserRound className={styles.fieldIcon} size={17} />

                          <input
                            id="ai-full-name"
                            type="text"
                            value={fullName}
                            maxLength={100}
                            placeholder={t.namePlaceholder}
                            onChange={(event) => {
                              setFullName(event.target.value);
                              clearError("fullName");
                            }}
                          />
                        </div>

                        {errors.fullName && (
                          <p className={styles.fieldError}>
                            {errors.fullName}
                          </p>
                        )}
                      </div>

                      {/* ROW 1 - Phone Number */}
                      <div className={styles.field}>
                        <label htmlFor="ai-phone">
                          {t.phone}
                          <span className={styles.requiredMark}>*</span>
                        </label>

                        <div
                          className={`${styles.inputWrap} ${
                            errors.phone ? styles.inputError : ""
                          }`}
                        >
                          <PhoneCall className={styles.fieldIcon} size={17} />

                          <input
                            id="ai-phone"
                            type="tel"
                            dir="ltr"
                            value={phone}
                            placeholder={t.phonePlaceholder}
                            onChange={(event) => {
                              setPhone(event.target.value);
                              clearError("phone");
                            }}
                          />
                        </div>

                        {errors.phone && (
                          <p className={styles.fieldError}>
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      {/* ROW 1 - Country Code */}
                      <div className={styles.field}>
                        <label htmlFor="ai-country-code">
                          {aiT.countryCode}
                          <span className={styles.requiredMark}>*</span>
                        </label>

                        <CountryCodeDropdown
                          id="ai-country-code"
                          value={countryCode}
                          placeholder={aiT.countryCode}
                          isArabic={isArabic}
                          error={errors.countryCode}
                          searchPlaceholder={aiT.searchCountries}
                          noResults={aiT.noCountry}
                          onChange={(value) => {
                            setCountryCode(value);
                            clearError("countryCode");
                          }}
                        />

                        {errors.countryCode && (
                          <p className={styles.fieldError}>
                            {errors.countryCode}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className={styles.secondRowGrid}>
                      {/* ROW 2 - Nationality */}
                      <div className={styles.field}>
                        <label htmlFor="ai-nationality">
                          {t.nationality}
                          <span className={styles.requiredMark}>*</span>
                        </label>

                        <CustomDropdown
                          id="ai-nationality"
                          value={nationality}
                          placeholder={
                            isLoadingCountries
                              ? t.nationalityLoading
                              : t.nationalityPlaceholder
                          }
                          options={nationalityOptions}
                          icon={<Globe2 size={17} />}
                          isArabic={isArabic}
                          error={errors.nationality}
                          searchPlaceholder={aiT.searchNationalities}
                          noResults={aiT.noNationality}
                          onChange={(value) => {
                            setNationality(value);
                            clearError("nationality");
                          }}
                        />

                        {errors.nationality && (
                          <p className={styles.fieldError}>
                            {errors.nationality}
                          </p>
                        )}
                      </div>

                      {/* ROW 2 - Gender */}
                      <fieldset className={styles.genderField}>
                        <legend>
                          {t.gender}
                          <span className={styles.requiredMark}>*</span>
                        </legend>

                        <div className={styles.genderRadioGroup}>
                          {genderOptions.map((option) => (
                            <label
                              key={option.value}
                              className={styles.genderRadioOption}
                            >
                              <input
                                type="radio"
                                name="ai-gender"
                                value={option.value}
                                checked={gender === option.value}
                                onChange={() => {
                                  setGender(option.value);
                                  clearError("gender");
                                }}
                              />

                              <span className={styles.customRadio} />
                              <span>{option.label}</span>
                            </label>
                          ))}
                        </div>

                        {errors.gender && (
                          <p className={styles.genderFieldError}>
                            {errors.gender}
                          </p>
                        )}
                      </fieldset>

                      {/* ROW 2 - Date of Birth */}
                      <div className={styles.field}>
                        <label htmlFor="ai-dob">
                          {aiT.dateOfBirth}
                          <span className={styles.requiredMark}>*</span>
                        </label>

                        <div
                          className={`${styles.inputWrap} ${
                            errors.dob ? styles.inputError : ""
                          }`}
                        >
                          <CalendarDays className={styles.fieldIcon} size={17} />

                          <input
                            id="ai-dob"
                            type="date"
                            value={dob}
                            max={new Date().toISOString().slice(0, 10)}
                            onChange={(event) => {
                              setDob(event.target.value);
                              clearError("dob");
                            }}
                          />
                        </div>

                        {errors.dob && (
                          <p className={styles.fieldError}>{errors.dob}</p>
                        )}
                      </div>
                    </div>
                  </div>
                </section>

                {/* ROW 3 - Attachments */}
                <section className={styles.formSection}>
                  <div className={styles.sectionHeading}>
                    <span className={styles.sectionIcon}>
                      <FileText size={17} />
                    </span>

                    <div>
                      <h2>{aiT.attachments}</h2>
                      <p>{aiT.attachmentsDescription}</p>
                    </div>
                  </div>

                  <div
                    className={`${styles.fieldsGrid} ${styles.attachmentsGrid}`}
                  >
                    {renderUpload("passport", passport, passportInputRef)}
                    {renderUpload("video", video, videoInputRef)}
                  </div>
                </section>

                {/* Declaration & Terms */}
                <section className={styles.formSection}>
                  <div className={styles.sectionHeading}>
                    <span className={styles.sectionIcon}>
                      <CheckCircle2 size={17} />
                    </span>

                    <div>
                      <h2>{aiT.confirmations}</h2>
                      <p>{aiT.confirmationsDescription}</p>
                    </div>
                  </div>

                  <div className={styles.declarationCard}>
                    <div className={styles.checkboxRow}>
                      <input
                        id="declaration"
                        name="declaration"
                        type="checkbox"
                        checked={declarationAccepted}
                        onChange={(event) => {
                          setDeclarationAccepted(event.target.checked);
                          clearError("declarationAccepted");
                        }}
                        aria-invalid={Boolean(errors.declarationAccepted)}
                      />

                      <label htmlFor="declaration">
                        {aiT.declarationAgreement}
                      </label>

                      <span className={styles.requiredMark}>*</span>
                    </div>

                    <p className={styles.declarationDescription}>
                      {aiT.declarationDescription}
                    </p>

                    <div className={styles.termsFileCard}>
                      <div className={styles.termsFileIcon}>
                        <FileText size={24} />
                      </div>

                      <div className={styles.termsFileInfo}>
                        <strong>{aiT.declarationTitle}</strong>
                        <span>{aiT.declarationFileHint}</span>
                      </div>

                      <a
                        href="/files/declaration and undertaking for AI-GENERATED VIDEO.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.termsFileDownload}
                        download
                      >
                        <Download size={17} />
                        <span>{aiT.downloadDeclaration}</span>
                      </a>
                    </div>

                    {errors.declarationAccepted && (
                      <p className={styles.fieldError}>
                        {errors.declarationAccepted}
                      </p>
                    )}

                    {/* Signed Declaration Upload */}
                    <div className={styles.field}>
                      <label htmlFor="ai-declaration-file">
                        {aiT.declarationFile}
                        <span className={styles.requiredMark}>*</span>
                      </label>

                      <label
                        htmlFor="ai-declaration-file"
                        className={`${styles.uploadBox} ${
                          errors.declarationFile ? styles.uploadError : ""
                        }`}
                      >
                        <input
                          ref={declarationInputRef}
                          id="ai-declaration-file"
                          type="file"
                          accept=".pdf,application/pdf"
                          onChange={handleDeclarationFileChange}
                        />

                        {declarationFile ? (
                          <>
                            <span className={styles.uploadIcon}>
                              <FileText size={20} />
                            </span>

                            <span className={styles.fileDetails}>
                              <strong>{declarationFile.name}</strong>
                              <small>
                                {(declarationFile.size / (1024 * 1024)).toFixed(2)} MB
                              </small>
                            </span>

                            <span className={styles.uploadCheck}>
                              <Check size={17} />
                            </span>

                            <button
                              type="button"
                              className={styles.removeFile}
                              aria-label={aiT.removeFile}
                              onClick={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                removeDeclarationFile();
                              }}
                            >
                              <X size={16} />
                            </button>
                          </>
                        ) : (
                          <>
                            <span className={styles.uploadIcon}>
                              <Upload size={20} />
                            </span>

                            <span className={styles.fileDetails}>
                              <strong>{aiT.chooseFile}</strong>
                              <small>{aiT.declarationFileHint}</small>
                            </span>

                            <span className={styles.uploadAction}>
                              <ArrowUpRight size={17} />
                            </span>
                          </>
                        )}
                      </label>

                      {errors.declarationFile && (
                        <p className={styles.fieldError}>
                          {errors.declarationFile}
                        </p>
                      )}
                    </div>
                  </div>

                {/* Terms & Conditions */}
                <div className={styles.formNotes}>
                  <div className={styles.checkboxRow}>
                    <input
                      id="terms"
                      name="terms"
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(event) => {
                        setTermsAccepted(event.target.checked);
                        clearError("termsAccepted");
                      }}
                      aria-invalid={Boolean(errors.termsAccepted)}
                    />

                    <label htmlFor="terms">
                      {aiT.termsAgreement}
                    </label>

                    <a
                      href="/files/FPA_AI_Video_Competition_New_Design.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className={styles.termsLink}
                    >
                      {aiT.termsDownload}
                    </a>

                    <span className={styles.requiredMark}>*</span>
                  </div>

                  {errors.termsAccepted && (
                    <p className={styles.fieldError}>
                      {errors.termsAccepted}
                    </p>
                  )}

                  <p className={styles.requiredNote}>
                    <span className={styles.requiredMark}>*</span>{" "}
                    {t.requiredNote}
                  </p>
                </div>
                </section>

                {/* Submit Button */}
                <button
                  type="submit"
                  className={styles.mainButton}
                  disabled={isSubmitting}
                >
                  <span className={styles.topKey} />

                  <span className={styles.buttonText}>
                    {isSubmitting ? aiT.submitting : aiT.submit}
                  </span>

                  <span className={styles.bottomKey1} />
                  <span className={styles.bottomKey2} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
