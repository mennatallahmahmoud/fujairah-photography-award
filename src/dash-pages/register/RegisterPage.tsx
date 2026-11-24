"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  FileText,
  Globe2,
  LockKeyhole,
  CalendarDays,
  Mail,
  Phone,
  PhoneCall,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import {
  defaultCountries,
  parseCountry,
} from "react-international-phone";

import { useLanguage } from "@/components/providers/LanguageProvider";
import {
  getCountriesRequest,
  registerRequest,
  saveAuthSession,
} from "@/services/dashboard/auth";
import type {
  ApiCountry,
  RegisterResponse,
} from "@/services/dashboard/auth";
import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import styles from "./RegisterPage.module.css";

type DropdownOption = {
  value: string;
  label: string;
  detail?: string;
};

type CustomDropdownProps = {
  id: string;
  value: string;
  placeholder: string;
  options: DropdownOption[];
  icon: ReactNode;
  isArabic: boolean;
  error?: string;
  onChange: (value: string) => void;
};

type RegisterApiResponse = RegisterResponse & {
  errors?: Record<string, string | string[]>;
};

const allowedFileTypes = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];

const maxFileSize = 5 * 1024 * 1024;

function CustomDropdown({
  id,
  value,
  placeholder,
  options,
  icon,
  isArabic,
  error,
  onChange,
}: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find(
    (option) => option.value === value,
  );

  const normalizedSearch = search.trim().toLowerCase();

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(normalizedSearch),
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
    if (isOpen) {
      searchRef.current?.focus();
    }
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
        aria-controls={`${id}-menu`}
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
          {selectedOption
            ? `${selectedOption.label}${
                selectedOption.detail
                  ? ` (${selectedOption.detail})`
                  : ""
              }`
            : placeholder}
        </span>

        <ArrowDown
          className={`${styles.selectArrow} ${
            isOpen ? styles.selectArrowOpen : ""
          }`}
          size={16}
          strokeWidth={1.7}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id={`${id}-menu`}
          className={styles.selectMenu}
        >
          <div className={styles.countryCodeSearchWrap}>
            <input
              ref={searchRef}
              type="search"
              className={styles.countryCodeSearch}
              placeholder={
                isArabic
                  ? "ابحث عن جنسية..."
                  : "Search nationalities..."
              }
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              aria-label={
                isArabic
                  ? "البحث عن جنسية"
                  : "Search nationalities"
              }
            />
          </div>

          <div
            className={styles.countryCodeOptions}
            role="listbox"
            aria-labelledby={id}
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`${styles.selectOption} ${
                    value === option.value
                      ? styles.selectOptionActive
                      : ""
                  }`}
                  role="option"
                  aria-selected={value === option.value}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                    setSearch("");
                  }}
                >
                  <span>{option.label}</span>

                  {option.detail && (
                    <span className={styles.optionDetail}>
                      {option.detail}
                    </span>
                  )}

                  {value === option.value && (
                    <Check
                      className={styles.optionCheck}
                      size={15}
                      aria-hidden="true"
                    />
                  )}
                </button>
              ))
            ) : (
              <p className={styles.countryCodeEmpty}>
                {isArabic
                  ? "لا توجد جنسية مطابقة"
                  : "No matching nationality"}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

type CountryCodeDropdownProps = {
  id: string;
  value: string;
  placeholder: string;
  isArabic: boolean;
  error?: string;
  onChange: (value: string) => void;
};

const callingCountries = defaultCountries.map(parseCountry);

function getCountryCodeLabel(iso2: string) {
  return iso2.toUpperCase();
}

function CountryCodeDropdown({
  id,
  value,
  placeholder,
  isArabic,
  error,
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
    if (isOpen) {
      searchRef.current?.focus();
    }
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
        aria-controls={`${id}-menu`}
        onClick={() => setIsOpen((current) => !current)}
      >
        <PhoneCall size={16} strokeWidth={1.7} aria-hidden="true" stroke="#ee6c4d"/>

        <span className={styles.countryCodeSelected}>
          {selectedCountry ? (
            <>
              <span className={styles.countryCodeAbbreviation}>
                {getCountryCodeLabel(selectedCountry.iso2)}
              </span>

              <span dir="ltr">
                +{selectedCountry.dialCode}
              </span>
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
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id={`${id}-menu`}
          className={styles.countryCodeMenu}
        >
          <div className={styles.countryCodeSearchWrap}>
            <input
              ref={searchRef}
              type="search"
              className={styles.countryCodeSearch}
              placeholder={
                isArabic
                  ? "ابحث عن دولة..."
                  : "Search countries..."
              }
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              aria-label={
                isArabic
                  ? "البحث عن دولة"
                  : "Search countries"
              }
            />
          </div>

          <div
            className={styles.countryCodeOptions}
            role="listbox"
            aria-labelledby={id}
          >
            {filteredCountries.length > 0 ? (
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
                    {getCountryCodeLabel(country.iso2)}
                  </span>

                  <span
                    className={styles.countryCodeCountryName}
                  >
                    {country.name}
                  </span>

                  <span
                    className={styles.countryCodeDial}
                    dir="ltr"
                  >
                    +{country.dialCode}
                  </span>

                  {value === country.dialCode && (
                    <Check size={14} aria-hidden="true" />
                  )}
                </button>
              ))
            ) : (
              <p className={styles.countryCodeEmpty}>
                {isArabic
                  ? "لا توجد دولة مطابقة"
                  : "No matching countries"}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const { locale } = useLanguage();

  const isArabic = locale === "ar";
  const lang = isArabic ? "ar" : "en";

  const t = isArabic
    ? arMessages.auth.register
    : enMessages.auth.register;

  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [nationality, setNationality] = useState("");
  const [apiCountries, setApiCountries] = useState<ApiCountry[]>([]);
  const [isLoadingCountries, setIsLoadingCountries] = useState(true);
  const [countriesLoadError, setCountriesLoadError] = useState(false);

  const [countryCode, setCountryCode] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [peopleOfDetermination, setPeopleOfDetermination] =
    useState("");
  const [determinationDetails, setDeterminationDetails] =
    useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passport, setPassport] = useState<File | null>(null);

  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"error" | "info">(
    "error",
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const isSubmittingRef = useRef(false);
  const registrationStartedAt = useRef<number | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadCountries() {
      setIsLoadingCountries(true);
      setCountriesLoadError(false);

      try {
        const result = await getCountriesRequest(lang);

        if (!result.ok || !Array.isArray(result.data?.data)) {
          throw new Error("Unable to load countries");
        }

        if (isMounted) {
          setApiCountries(result.data.data);
          setCountriesLoadError(false);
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

  useEffect(() => {
    if (registrationStartedAt.current === null) {
      registrationStartedAt.current = Date.now();
    }
  }, []);

  const normalizedCountryCode = countryCode
    .trim()
    .replace(/[\s\-().]/g, "");

  const countryCodeDigits = normalizedCountryCode.replace(
    /\D/g,
    "",
  );

  const formattedCountryCode = countryCodeDigits
    ? `+${countryCodeDigits}`
    : "";

  const nationalityOptions: DropdownOption[] = apiCountries.map(
    (country) => ({
      value: String(country.id),
      label: country.name,
    }),
  );

  const genderOptions: DropdownOption[] = [
    { value: "male", label: t.male },
    { value: "female", label: t.female },
  ];

  function clearFieldError(field: string) {
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const updated = { ...current };
      delete updated[field];

      return updated;
    });

    setNotice("");
  }

  function handlePassportChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0] ?? null;

    setPassport(null);
    clearFieldError("passport");

    if (!file) {
      return;
    }

    if (!allowedFileTypes.includes(file.type)) {
      setErrors((current) => ({
        ...current,
        passport: t.fileTypeInvalid,
      }));

      event.target.value = "";
      return;
    }

    if (file.size > maxFileSize) {
      setErrors((current) => ({
        ...current,
        passport: t.fileSizeInvalid,
      }));

      event.target.value = "";
      return;
    }

    setPassport(file);
  }

  function validateForm() {
    const nextErrors: Record<string, string> = {};

    const trimmedName = fullName.trim();

    const normalizedPhone = phone.replace(/[\s\-().]/g, "");
    const digitsOnlyPhone = normalizedPhone.replace(/\D/g, "");

    if (!trimmedName) {
      nextErrors.fullName = t.required;
    } else if (
      trimmedName.length < 2 ||
      trimmedName.length > 100 ||
      !/^[\p{L}\p{M}\s.'’-]+$/u.test(trimmedName)
    ) {
      nextErrors.fullName = t.nameInvalid;
    }

    const today = new Date();
    const todayDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    if (!dob) {
      nextErrors.dob = isArabic
        ? "تاريخ الميلاد مطلوب"
        : "Date of birth is required";
    } else if (
      !/^\d{4}-\d{2}-\d{2}$/.test(dob) ||
      Number.isNaN(Date.parse(dob)) ||
      dob > todayDate
    ) {
      nextErrors.dob = isArabic
        ? "يرجى إدخال تاريخ ميلاد صحيح"
        : "Please enter a valid date of birth";
    }

    if (!nationality) {
      nextErrors.nationality = t.nationalityRequired;
    } else if (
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

    if (!countryCode.trim()) {
      nextErrors.countryCode = t.countryCodeRequired;
    } else if (
      !/^\+?\d{1,4}$/.test(normalizedCountryCode) ||
      !countryCodeDigits
    ) {
      nextErrors.countryCode = t.countryCodeRequired;
    }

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

    if (!email.trim()) {
      nextErrors.email = t.emailRequired;
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
    ) {
      nextErrors.email = t.emailInvalid;
    }

    if (!password) {
      nextErrors.password = t.passwordRequired;
    } else if (
      password.length < 8 ||
      !/[A-Za-z\u00C0-\u024F\u0600-\u06FF]/.test(password) ||
      !/\d/.test(password) ||
      !/[^A-Za-z0-9\u00C0-\u024F\u0600-\u06FF]/.test(password)
    ) {
      nextErrors.password = t.passwordInvalid;
    }

    if (!passport) {
      nextErrors.passport = t.passportRequired;
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  function getApiErrorMessage(
    response: RegisterApiResponse,
  ): string {
    const apiErrors = response.errors;

    if (apiErrors) {
      const firstError = Object.values(apiErrors).find(
        (value) =>
          (typeof value === "string" && value.trim()) ||
          (Array.isArray(value) && value.length > 0),
      );

      if (typeof firstError === "string") {
        return firstError;
      }

      if (Array.isArray(firstError)) {
        return firstError[0] || t.registrationFailed;
      }
    }

    return response.message || t.registrationFailed;
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (isSubmittingRef.current) {
      return;
    }

    setNotice("");

    if (isLoadingCountries || countriesLoadError) {
      setNoticeType("error");
      setNotice(
        countriesLoadError
          ? t.nationalityLoadError
          : t.nationalityLoading,
      );
      return;
    }

    if (!validateForm()) {
      setNoticeType("error");
      return;
    }

    if (!passport) {
      setNoticeType("error");
      setNotice(t.registrationFailed);
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setNotice("");

    try {

      const regTimeSeconds = Math.max(
        1,
        Math.floor(
          (Date.now() -
            (registrationStartedAt.current ?? Date.now())) /
            1000,
        ),
      );
      const normalizedPhone = phone.replace(/[\s\-().]/g, "");
      const phoneDigits = normalizedPhone.replace(/\D/g, "");

      let phoneWithoutDialCode = normalizedPhone;

      if (
        normalizedPhone.startsWith("+") &&
        countryCodeDigits &&
        phoneDigits.startsWith(countryCodeDigits)
      ) {
        phoneWithoutDialCode = phoneDigits.slice(
          countryCodeDigits.length,
        );
      }

      const result = await registerRequest(
        {
          name: fullName.trim(),
          dob,
          nat: Number(nationality),
          gender,
          country_code: formattedCountryCode,
          phone: phoneWithoutDialCode,
          email: email.trim(),
          password,
          pass_file: passport,
          disability: peopleOfDetermination,
          disabilityNotes:
            peopleOfDetermination === "yes"
              ? determinationDetails.trim()
              : "",
          reg_time: regTimeSeconds,
        },
        lang,
      );

      const response = result.data as RegisterApiResponse;

      if (!result.ok) {
        setNoticeType("error");
        setNotice(getApiErrorMessage(response));
        return;
      }

      if (!response.token || !response.data) {
        setNoticeType("error");
        setNotice(t.registrationFailed);
        return;
      }

      saveAuthSession(response.token, response.data);

      setNoticeType("info");
      setNotice(response.message || t.registrationSuccess);

      router.replace("/dashboard");
    } catch {
      setNoticeType("error");
      setNotice(t.registrationUnexpectedError);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  function removePassport() {
    setPassport(null);
    clearFieldError("passport");

    const input = document.getElementById(
      "register-passport",
    ) as HTMLInputElement | null;

    if (input) {
      input.value = "";
    }
  }

  return (
    <section
      className={styles.registerPage}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className={styles.shell}>
        <aside className={styles.visualPanel}>
          <div className={styles.visualImage} />
          <div className={styles.visualOverlay} />

          <div className={styles.visualTop}>
            <span className={styles.visualMark}>
              <span />
              {t.visualEyebrow}
            </span>
          </div>

          <div className={styles.visualContent}>
            <span className={styles.visualRule} />

            <p className={styles.visualKicker}>
              FUJAIRAH PHOTOGRAPHY AWARD
            </p>

            <h2>{t.visualHeading}</h2>

            <p className={styles.visualDescription}>
              {t.visualDescription}
            </p>
          </div>

          <div className={styles.visualBottom}>
            <span>{t.secure}</span>
          </div>
        </aside>

        <div className={styles.formPanel}>
          <div className={styles.formInner}>
            <div className={styles.mobileBrand}>
              <Image
                src={
                  isArabic
                    ? "/images/Fujairah Photography Award-02-ar.png"
                    : "/images/Fujairah Photography Award-02.png"
                }
                alt="Fujairah Photography Award"
                width={225}
                height={60}
                priority
                className={styles.brandLogo}
              />
            </div>

            <div className={styles.formHeading}>
              <span className={styles.eyebrow}>
                <span />
                {t.eyebrow}
              </span>

              <h1>{t.heading}</h1>
              <p>{t.description}</p>
            </div>

            <form
              className={styles.form}
              onSubmit={handleSubmit}
              noValidate
            >
              <section className={styles.formSection}>
                <div className={styles.sectionHeading}>
                  <span className={styles.sectionIcon}>
                    <UserRound size={17} strokeWidth={1.7} />
                  </span>

                  <div>
                    <h2>{t.personalSection}</h2>
                    <p>{t.personalDescription}</p>
                  </div>
                </div>

                {/* Name, date of birth and nationality */}
                <div className={styles.fieldsGrid}>
                  <div
                    className={`${styles.field} ${styles.fullWidth}`}
                  >
                    <label htmlFor="register-name">
                      {t.name}
                      <span className={styles.requiredMark} aria-hidden="true">*</span>
                    </label>

                    <div
                      className={`${styles.inputWrap} ${
                        errors.fullName ? styles.inputError : ""
                      }`}
                    >
                      <UserRound
                        className={styles.fieldIcon}
                        size={17}
                      />

                      <input
                        id="register-name"
                        name="fullName"
                        type="text"
                        autoComplete="name"
                        placeholder={t.namePlaceholder}
                        value={fullName}
                        maxLength={100}
                        aria-invalid={Boolean(errors.fullName)}
                        onChange={(event) => {
                          setFullName(event.target.value);
                          clearFieldError("fullName");
                        }}
                      />
                    </div>

                    {errors.fullName && (
                      <p className={styles.fieldError}>
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="register-dob">
                      {isArabic ? "تاريخ الميلاد" : "Date of birth"}
                      <span className={styles.requiredMark} aria-hidden="true">*</span>
                    </label>

                    <div
                      className={`${styles.inputWrap} ${
                        errors.dob ? styles.inputError : ""
                      }`}
                    >
                      <CalendarDays
                        className={styles.fieldIcon}
                        size={17}
                      />

                      <input
                        id="register-dob"
                        name="dob"
                        type="date"
                        autoComplete="bday"
                        value={dob}
                        max={(() => {
                          const today = new Date();
                          const year = today.getFullYear();
                          const month = String(
                            today.getMonth() + 1,
                          ).padStart(2, "0");
                          const day = String(
                            today.getDate(),
                          ).padStart(2, "0");

                          return `${year}-${month}-${day}`;
                        })()}
                        aria-invalid={Boolean(errors.dob)}
                        onChange={(event) => {
                          setDob(event.target.value);
                          clearFieldError("dob");
                        }}
                      />
                    </div>

                    {errors.dob && (
                      <p className={styles.fieldError}>
                        {errors.dob}
                      </p>
                    )}
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="register-nationality">
                      {t.nationality}
                      <span className={styles.requiredMark} aria-hidden="true">*</span>
                    </label>

                    <CustomDropdown
                      id="register-nationality"
                      value={nationality}
                      placeholder={
                        isLoadingCountries
                          ? t.nationalityLoading
                          : t.nationalityPlaceholder
                      }
                      options={nationalityOptions}
                      icon={
                        <Globe2 size={17} strokeWidth={1.6} />
                      }
                      isArabic={isArabic}
                      error={errors.nationality}
                      onChange={(value) => {
                        setNationality(value);
                        clearFieldError("nationality");
                      }}
                    />

                    {countriesLoadError && (
                      <p className={styles.fieldError} role="alert">
                        {t.nationalityLoadError}
                      </p>
                    )}

                    {!countriesLoadError && errors.nationality && (
                      <p className={styles.fieldError}>
                        {errors.nationality}
                      </p>
                    )}
                  </div>
                </div>

                {/* Country calling code and phone number */}
                <div className={styles.phoneFieldsRow}>
                  <div
                    className={`${styles.field} ${styles.phoneField}`}
                  >
                    <label htmlFor="register-phone">
                      {t.phone}
                      <span className={styles.requiredMark} aria-hidden="true">*</span>
                    </label>

                    <div
                      className={`${styles.inputWrap} ${
                        errors.phone ? styles.inputError : ""
                      }`}
                    >
                      <Phone
                        className={styles.fieldIcon}
                        size={17}
                      />

                      <input
                        id="register-phone"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel-national"
                        placeholder={
                          countryCodeDigits === "971"
                            ? "05XXXXXXXX"
                            : t.phonePlaceholder
                        }
                        maxLength={20}
                        value={phone}
                        aria-invalid={Boolean(errors.phone)}
                        onChange={(event) => {
                          setPhone(event.target.value.slice(0, 20));
                          clearFieldError("phone");
                        }}
                      />
                    </div>

                    {errors.phone && (
                      <p className={styles.fieldError}>
                        {errors.phone}
                      </p>
                    )}
                  </div>
                  <div
                    className={`${styles.field} ${styles.countryCodeField}`}
                  >
                    <label htmlFor="register-country-code">
                      {t.countryCode}
                      <span className={styles.requiredMark} aria-hidden="true">*</span>
                    </label>

                    <CountryCodeDropdown
                      id="register-country-code"
                      value={countryCodeDigits}
                      placeholder={t.countryCodePlaceholder}
                      isArabic={isArabic}
                      error={errors.countryCode}
                      onChange={(value) => {
                        setCountryCode(value);
                        clearFieldError("countryCode");
                        clearFieldError("phone");
                      }}
                    />

                    {errors.countryCode && (
                      <p className={styles.fieldError}>
                        {errors.countryCode}
                      </p>
                    )}
                  </div>
                </div>

                <div className={styles.personalOptionsRow}>
                  <fieldset
                    className={`${styles.field} ${styles.genderField}`}
                    aria-describedby={
                      errors.gender ? "register-gender-error" : undefined
                    }
                  >
                    <legend>
                      {t.gender}
                      <span className={styles.requiredMark} aria-hidden="true">
                        *
                      </span>
                    </legend>

                    <div
                      className={styles.radioGroup}
                      role="radiogroup"
                      aria-label={t.gender}
                    >
                      {genderOptions.map((option) => (
                        <label
                          key={option.value}
                          className={`${styles.radioOption} ${
                            gender === option.value
                              ? styles.genderRadioSelected
                              : ""
                          }`}
                        >
                          <input
                            type="radio"
                            name="gender"
                            value={option.value}
                            checked={gender === option.value}
                            onChange={() => {
                              setGender(option.value);
                              clearFieldError("gender");
                            }}
                          />

                          <span className={styles.customRadio} />
                          <span>{option.label}</span>
                        </label>
                      ))}
                    </div>

                    {errors.gender && (
                      <p
                        id="register-gender-error"
                        className={styles.fieldError}
                      >
                        {errors.gender}
                      </p>
                    )}
                  </fieldset>

                  <fieldset className={styles.optionalFieldset}>
                    <legend>{t.peopleOfDetermination}</legend>

                    <div className={styles.radioGroup}>
                      <label className={styles.radioOption}>
                        <input
                          type="radio"
                          name="peopleOfDetermination"
                          value="yes"
                          checked={peopleOfDetermination === "yes"}
                          onChange={() => setPeopleOfDetermination("yes")}
                        />
                        <span className={styles.customRadio} />
                        <span>{t.yes}</span>
                      </label>

                      <label className={styles.radioOption}>
                        <input
                          type="radio"
                          name="peopleOfDetermination"
                          value="no"
                          checked={peopleOfDetermination === "no"}
                          onChange={() => {
                            setPeopleOfDetermination("no");
                            setDeterminationDetails("");
                          }}
                        />
                        <span className={styles.customRadio} />
                        <span>{t.no}</span>
                      </label>
                    </div>

                    {peopleOfDetermination === "yes" && (
                      <div className={styles.detailsField}>
                        <textarea
                          name="determinationDetails"
                          rows={3}
                          maxLength={1000}
                          placeholder={t.detailsPlaceholder}
                          value={determinationDetails}
                          onChange={(event) =>
                            setDeterminationDetails(event.target.value)
                          }
                        />

                        <span className={styles.optionalHint}>
                          {t.detailsOptional}
                        </span>
                      </div>
                    )}
                  </fieldset>
                </div>
              </section>

              {/* Account details */}
              <section className={styles.formSection}>
                <div className={styles.sectionHeading}>
                  <span className={styles.sectionIcon}>
                    <LockKeyhole size={17} strokeWidth={1.7} />
                  </span>

                  <div>
                    <h2>{t.accountSection}</h2>
                    <p>{t.accountDescription}</p>
                  </div>
                </div>

                <div className={styles.fieldsGrid}>
                  <div
                    className={`${styles.field} ${styles.fullWidth}`}
                  >
                    <label htmlFor="register-email">
                      {t.email}
                      <span className={styles.requiredMark} aria-hidden="true">*</span>
                    </label>

                    <div
                      className={`${styles.inputWrap} ${
                        errors.email ? styles.inputError : ""
                      }`}
                    >
                      <Mail
                        className={styles.fieldIcon}
                        size={17}
                      />

                      <input
                        id="register-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder={t.emailPlaceholder}
                        value={email}
                        aria-invalid={Boolean(errors.email)}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          clearFieldError("email");
                        }}
                      />
                    </div>

                    {errors.email && (
                      <p className={styles.fieldError}>
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div
                    className={`${styles.field} ${styles.fullWidth}`}
                  >
                    <label htmlFor="register-password">
                      {t.password}
                      <span className={styles.requiredMark} aria-hidden="true">*</span>
                    </label>

                    <div
                      className={`${styles.inputWrap} ${
                        errors.password ? styles.inputError : ""
                      }`}
                    >
                      <LockKeyhole
                        className={styles.fieldIcon}
                        size={17}
                      />

                      <input
                        id="register-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder={t.passwordPlaceholder}
                        value={password}
                        aria-invalid={Boolean(errors.password)}
                        onChange={(event) => {
                          setPassword(event.target.value);
                          clearFieldError("password");
                        }}
                      />

                      <button
                        type="button"
                        className={styles.passwordToggle}
                        onClick={() =>
                          setShowPassword((current) => !current)
                        }
                        aria-label={
                          showPassword
                            ? t.hidePassword
                            : t.showPassword
                        }
                      >
                        {showPassword ? (
                          <EyeOff size={17} strokeWidth={1.6} />
                        ) : (
                          <Eye size={17} strokeWidth={1.6} />
                        )}
                      </button>
                    </div>

                    <p className={styles.fieldHint}>
                      {t.passwordHint}
                      <span className={styles.requiredMark} aria-hidden="true">*</span>
                    </p>

                    {errors.password && (
                      <p className={styles.fieldError}>
                        {errors.password}
                      </p>
                    )}
                  </div>
                </div>
              </section>

              {/* Attachments */}
              <section className={styles.formSection}>
                <div className={styles.sectionHeading}>
                  <span className={styles.sectionIcon}>
                    <FileText size={17} strokeWidth={1.7} />
                  </span>

                  <div>
                    <h2>{t.attachmentsSection}</h2>
                    <p>{t.attachmentsDescription}</p>
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="register-passport">
                    {t.passport}
                    <span className={styles.requiredMark} aria-hidden="true">*</span>
                  </label>

                  <label
                    className={`${styles.uploadBox} ${
                      errors.passport ? styles.uploadError : ""
                    }`}
                    htmlFor="register-passport"
                  >
                    <input
                      id="register-passport"
                      name="passport"
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                      onChange={handlePassportChange}
                      aria-invalid={Boolean(errors.passport)}
                    />

                    {passport ? (
                      <>
                        <span className={styles.uploadIcon}>
                          <FileText size={20} strokeWidth={1.6} />
                        </span>

                        <span className={styles.fileDetails}>
                          <strong>{passport.name}</strong>
                          <small>
                            {(passport.size / (1024 * 1024)).toFixed(2)}{" "}
                            MB
                          </small>
                        </span>

                        <span className={styles.uploadCheck}>
                          <Check size={17} />
                        </span>

                        <button
                          type="button"
                          className={styles.removeFile}
                          aria-label={t.removeFile}
                          onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            removePassport();
                          }}
                        >
                          <X size={16} />
                        </button>
                      </>
                    ) : (
                      <>
                        <span className={styles.uploadIcon}>
                          <Upload size={20} strokeWidth={1.6} />
                        </span>

                        <span className={styles.fileDetails}>
                          <strong>{t.chooseFile}</strong>
                          <small>{t.noFileSelected}</small>
                        </span>

                        <span className={styles.uploadAction}>
                          <ArrowUpRight size={17} />
                        </span>
                      </>
                    )}
                  </label>

                  <p className={styles.fieldHint}>
                    {t.passportHint}
                  </p>

                  {errors.passport && (
                    <p className={styles.fieldError}>
                      {errors.passport}
                    </p>
                  )}
                </div>
              </section>

              {notice && (
                <p
                    className={`${styles.notice} ${
                      noticeType === "info" ? styles.infoNotice : ""
                    }`}
                    role="status"
                    aria-live="polite"
                  >
                    {notice}
                </p>
                )}

                <p className={styles.requiredNote}>
                <span className={styles.requiredMark} aria-hidden="true">
                  *
                </span>{" "}
                {t.requiredNote}
              </p>

              <button
                type="submit"
                className={styles.mainButton}
                disabled={isSubmitting || isLoadingCountries}
                aria-busy={isSubmitting}
              >
                <span className={styles.topKey} />

                <span className={styles.buttonText}>
                  {isSubmitting ? t.submitting : t.submit}
                </span>

                <span className={styles.bottomKey1} />
                <span className={styles.bottomKey2} />
              </button>
            </form>

            <div className={styles.loginPrompt}>
              <p>{t.alreadyHaveAccount}</p>

              <Link href="/login" className={styles.loginLink}>
                {t.login}
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
