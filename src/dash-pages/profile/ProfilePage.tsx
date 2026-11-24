"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import {
  Accessibility,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  FileCheck2,
  Globe,
  Info,
  LockKeyhole,
  Mail,
  Phone,
  RefreshCw,
  RotateCcw,
  Search,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { defaultCountries, parseCountry } from "react-international-phone";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";
import { getCountriesRequest } from "@/services/dashboard/auth";
import {
  getProfileRequest,
  updateProfileRequest,
  type ProfileUser,
} from "@/services/dashboard/profile";

import styles from "./ProfilePage.module.css";

type Locale = "en" | "ar";

type Country = {
  id: number;
  name: string;
  code?: string | number;
};

type ProfileFormValues = {
  name: string;
  email: string;
  dob: string;
  countryCode: string;
  phoneNumber: string;
  nat: string;
  gender: string;
  disability: string;
  disabilityNotes: string;
};

type ProfileMessages = {
  title: string;
  subtitle: string;
  loading: string;
  loadError: string;
  retry: string;
  personalInformation: string;
  personalInformationDescription: string;
  fullName: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  nationality: string;
  selectNationality: string;
  nationalityLoadError: string;
  gender: string;
  selectGender: string;
  male: string;
  female: string;
  disability: string;
  yes: string;
  no: string;
  disabilityNotes: string;
  disabilityNotesPlaceholder: string;
  passportSection: string;
  passportDescription: string;
  passportUploaded: string;
  passportNotUploaded: string;
  passportFileUnavailable: string;
  saveChanges: string;
  cancelChanges: string;
  saveUnavailable: string;
  unsavedChanges: string;
  noChanges: string;
  required: string;
  unknownNationality: string;
  unknownGender: string;
  currentPassword: string;
  newPassword: string;
  passwordDescription: string;
  showPassword: string;
  hidePassword: string;
  passwordPairRequired: string;
  passportChooseFile: string;
  passportReplaceFile: string;
  passportSelectedFile: string;
  passportRemoveFile: string;
  passportFileTypes: string;
  passportInvalidType: string;
  passportTooLarge: string;
  saving: string;
  saveSuccess: string;
  saveError: string;
  validationError: string;
  sessionExpired: string;
  passwordRequired: string;
  passwordInvalid: string;
};

const EMPTY_FORM: ProfileFormValues = {
  name: "",
  email: "",
  dob: "",
  countryCode: "",
  phoneNumber: "",
  nat: "",
  gender: "",
  disability: "",
  disabilityNotes: "",
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ACCEPTED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
];

const callingCountries = defaultCountries.map(parseCountry);

type CallingCountry = (typeof callingCountries)[number];

function normalizeDateOfBirth(
  value: string | null | undefined,
): string {
  if (!value) return "";

  const trimmedValue = String(value).trim();
  if (!trimmedValue) return "";

  const isoMatch = trimmedValue.match(
    /^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|T|\s)/,
  );

  if (isoMatch) {
    const [, year, month, day] = isoMatch;

    return isValidDateParts(
      Number(year),
      Number(month),
      Number(day),
    )
      ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
      : "";
  }

  const dayFirstMatch = trimmedValue.match(
    /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/,
  );

  if (dayFirstMatch) {
    const [, day, month, year] = dayFirstMatch;

    return isValidDateParts(
      Number(year),
      Number(month),
      Number(day),
    )
      ? `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`
      : "";
  }

  return "";
}

function isValidDateParts(
  year: number,
  month: number,
  day: number,
): boolean {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function normalizeDisability(
  value: string | null | undefined,
): string {
  const normalized = String(value ?? "").trim().toLowerCase();

  if (["yes", "1", "true"].includes(normalized)) return "yes";
  if (["no", "0", "false"].includes(normalized)) return "no";

  return normalized;
}

function createFormValues(profile: ProfileUser): ProfileFormValues {
  const countryCode = profile.countryCode ?? "";
  let phoneNumber = profile.phoneNumber ?? "";

  if (!phoneNumber && profile.phone) {
    const normalizedPhone = profile.phone.replace(/^\+/, "");
    const normalizedCode = countryCode.replace(/^\+/, "");

    phoneNumber =
      normalizedCode && normalizedPhone.startsWith(normalizedCode)
        ? normalizedPhone.slice(normalizedCode.length)
        : normalizedPhone;
  }

  return {
    name: profile.name ?? "",
    email: profile.email ?? "",
    dob: normalizeDateOfBirth(profile.dob),
    countryCode: countryCode.replace(/^\+/, ""),
    phoneNumber,
    nat: profile.nat == null ? "" : String(profile.nat),
    gender: profile.gender ?? "",
    disability: normalizeDisability(profile.disability),
    disabilityNotes: profile.disabilityNotes ?? "",
  };
}

type ApiErrorBody = {
  message?: string;
  errors?: Record<string, string[] | string>;
};

function getApiErrorMessage(
  body: ApiErrorBody | undefined,
  fallback: string,
): string {
  if (body?.errors) {
    const firstError = Object.values(body.errors)[0];

    if (Array.isArray(firstError) && firstError[0]) {
      return firstError[0];
    }

    if (typeof firstError === "string") {
      return firstError;
    }
  }

  return body?.message || fallback;
}

/* COUNTRY CALLING CODE SELECTOR */

type CountryCodeDropdownProps = {
  id: string;
  value: string;
  placeholder: string;
  isArabic: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
};

function CountryCodeDropdown({
  id,
  value,
  placeholder,
  isArabic,
  disabled = false,
  onChange,
}: CountryCodeDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectedCountry = callingCountries.find(
    (country) => country.dialCode === value,
  );

  const filteredCountries = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return callingCountries;

    return callingCountries.filter((country) => {
      const name = country.name.toLowerCase();
      const iso2 = country.iso2.toLowerCase();
      const dialCode = country.dialCode.toLowerCase();

      return (
        name.includes(query) ||
        iso2.includes(query) ||
        dialCode.includes(query.replace(/^\+/, ""))
      );
    });
  }, [search]);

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
      className={`${styles.customSelect} ${styles.countryCodeSelect}`}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <button
        id={id}
        type="button"
        className={`${styles.selectTrigger} ${
          isOpen ? styles.selectTriggerOpen : ""
        }`}
        onClick={() => {
          if (disabled) return;
          setIsOpen((current) => !current);
          setSearch("");
        }}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={placeholder}
      >
        <span className={styles.countryCodeValue}>
          {selectedCountry ? (
            <>
              <span className={styles.countryIso}>
                {selectedCountry.iso2.toUpperCase()}
              </span>
              <span className={styles.countryDialCode}>
                +{selectedCountry.dialCode}
              </span>
            </>
          ) : (
            <span className={styles.selectPlaceholder}>
              {placeholder}
            </span>
          )}
        </span>

        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`${styles.selectArrow} ${
            isOpen ? styles.selectArrowOpen : ""
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div className={styles.countryCodeMenu}>
          <div className={styles.countrySearchWrap}>
            <Search size={15} aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={isArabic ? "ابحث عن دولة..." : "Search countries..."}
              aria-label={isArabic ? "ابحث عن دولة" : "Search countries"}
            />
          </div>

          <div className={styles.countryCodeOptions} role="listbox">
            {filteredCountries.length ? (
              filteredCountries.map((country: CallingCountry) => {
                const isSelected = country.dialCode === value;

                return (
                  <button
                    key={`${country.iso2}-${country.dialCode}`}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`${styles.countryCodeOption} ${
                      isSelected ? styles.selectOptionActive : ""
                    }`}
                    onClick={() => {
                      onChange(country.dialCode);
                      setIsOpen(false);
                      setSearch("");
                    }}
                  >
                    <span className={styles.countryCodeOptionMain}>
                      <span className={styles.countryIso}>
                        {country.iso2.toUpperCase()}
                      </span>
                      <span className={styles.countryName}>
                        {country.name}
                      </span>
                    </span>

                    <span className={styles.countryOptionEnd}>
                      <span className={styles.countryDialCode}>
                        +{country.dialCode}
                      </span>
                      {isSelected && (
                        <Check
                          size={15}
                          aria-hidden="true"
                          className={styles.optionCheck}
                        />
                      )}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className={styles.countrySearchEmpty}>
                {isArabic ? "لا توجد نتائج" : "No countries found"}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* NATIONALITY DROPDOWN */

type DropdownOption = {
  value: string;
  label: string;
};

type CustomDropdownProps = {
  id: string;
  value: string;
  placeholder: string;
  options: DropdownOption[];
  isArabic: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
};


function CustomDropdown({
  id,
  value,
  placeholder,
  options,
  isArabic,
  disabled = false,
  onChange,
}: CustomDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selectedOption = options.find(
    (option) => option.value === value,
  );

  const filteredOptions = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return options;

    return options.filter((option) =>
      option.label.toLowerCase().includes(query),
    );
  }, [options, search]);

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
      className={styles.customSelect}
      dir={isArabic ? "rtl" : "ltr"}
    >
      <button
        id={id}
        type="button"
        className={`${styles.selectTrigger} ${
          isOpen ? styles.selectTriggerOpen : ""
        }`}
        onClick={() => {
          if (disabled) return;

          setIsOpen((current) => !current);
          setSearch("");
        }}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${id}-menu`}
      >
        <span
          className={`${styles.selectValue} ${
            !selectedOption ? styles.selectPlaceholder : ""
          }`}
        >
          {selectedOption?.label || placeholder}
        </span>

        <ChevronDown
          size={17}
          aria-hidden="true"
          className={`${styles.selectArrow} ${
            isOpen ? styles.selectArrowOpen : ""
          }`}
        />
      </button>

      {isOpen && !disabled && (
        <div
          id={`${id}-menu`}
          className={styles.selectMenu}
        >
          <div className={styles.countrySearchWrap}>
            <Search size={15} aria-hidden="true" />

            <input
              ref={searchRef}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={
                isArabic
                  ? "ابحث عن الجنسية..."
                  : "Search nationalities..."
              }
              aria-label={
                isArabic
                  ? "البحث عن الجنسية"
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
              filteredOptions.map((option) => {
                const isSelected = option.value === value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`${styles.selectOption} ${
                      isSelected ? styles.selectOptionActive : ""
                    }`}
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                      setSearch("");
                    }}
                  >
                    <span className={styles.optionContent}>
                      <span className={styles.optionLabel}>
                        {option.label}
                      </span>
                    </span>

                    {isSelected && (
                      <Check
                        size={16}
                        aria-hidden="true"
                        className={styles.optionCheck}
                      />
                    )}
                  </button>
                );
              })
            ) : (
              <p className={styles.countrySearchEmpty}>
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


/* PROFILE PAGE */

export default function ProfilePage() {
  const currentLocale = useLocale();
  const locale: Locale = currentLocale === "ar" ? "ar" : "en";
  const isArabic = locale === "ar";
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const messages = (
    locale === "ar" ? arMessages.dashboard.profile : enMessages.dashboard.profile
  ) as ProfileMessages;

  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [formValues, setFormValues] =
    useState<ProfileFormValues>(EMPTY_FORM);
  const [originalValues, setOriginalValues] =
    useState<ProfileFormValues>(EMPTY_FORM);

  const [countries, setCountries] = useState<Country[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingCountries, setIsLoadingCountries] = useState(true);
  const [hasCountryError, setHasCountryError] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "error">("success");
  const [reloadKey, setReloadKey] = useState(0);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const isDirty = useMemo(
    () =>
      JSON.stringify(formValues) !== JSON.stringify(originalValues) ||
      Boolean(passportFile) ||
      Boolean(currentPassword) ||
      Boolean(newPassword),
    [
      formValues,
      originalValues,
      passportFile,
      currentPassword,
      newPassword,
    ],
  );

  useEffect(() => {
    if (!notice) return;

    const timeout = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      setIsLoading(true);
      setError("");

      const token = sessionStorage.getItem("fpa_access_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const result = await getProfileRequest(token, locale);

        if (!isMounted) return;

        if (result.status === 401 || result.status === 403) {
          sessionStorage.removeItem("fpa_access_token");
          router.replace("/login");
          return;
        }

        if (!result.ok || !result.data?.data) {
          setError(messages.loadError);
          return;
        }

        const loadedProfile = result.data.data;
        const loadedValues = createFormValues(loadedProfile);

        setProfile(loadedProfile);
        setFormValues(loadedValues);
        setOriginalValues(loadedValues);
      } catch {
        if (isMounted) setError(messages.loadError);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    async function loadCountries() {
      setIsLoadingCountries(true);
      setHasCountryError(false);

      try {
        const result = await getCountriesRequest(locale);

        if (!isMounted) return;

        if (result.ok && Array.isArray(result.data?.data)) {
          setCountries(result.data.data as Country[]);
        } else {
          setHasCountryError(true);
        }
      } catch {
        if (isMounted) setHasCountryError(true);
      } finally {
        if (isMounted) setIsLoadingCountries(false);
      }
    }

    void loadProfile();
    void loadCountries();

    return () => {
      isMounted = false;
    };
  }, [locale, messages.loadError, reloadKey, router]);

  const updateField = useCallback(
    <K extends keyof ProfileFormValues>(
      field: K,
      value: ProfileFormValues[K],
    ) => {
      setFormValues((current) => ({ ...current, [field]: value }));
      setNotice("");
    },
    [],
  );

  function handleCancelChanges() {
    setFormValues({ ...originalValues });
    setCurrentPassword("");
    setNewPassword("");
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setPassportFile(null);
    setFileError("");
    setNotice("");

    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleRetry() {
    setReloadKey((current) => current + 1);
  }

  function handlePassportChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    setFileError("");
    setNotice("");

    if (!file) return;

    if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
      setFileError(messages.passportInvalidType);
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setFileError(messages.passportTooLarge);
      event.target.value = "";
      return;
    }

    setPassportFile(file);
  }

  function handleRemovePassport() {
    setPassportFile(null);
    setFileError("");

    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setFileError("");

    if (Boolean(currentPassword.trim()) !== Boolean(newPassword.trim())) {
      setNotice(messages.passwordPairRequired);
      setNoticeType("error");
      return;
    }

    // Validate new password only when changing password
    if (currentPassword.trim() && newPassword.trim()) {
      if (!newPassword) {
        setNotice(messages.passwordRequired);
        setNoticeType("error");
        return;
      }

      if (
        newPassword.length < 8 ||
        !/[A-Za-z\u00C0-\u024F\u0600-\u06FF]/.test(newPassword) ||
        !/\d/.test(newPassword) ||
        !/[^A-Za-z0-9\u00C0-\u024F\u0600-\u06FF]/.test(newPassword)
      ) {
        setNotice(messages.passwordInvalid);
        setNoticeType("error");
        return;
      }
    }

    if (!formValues.name.trim() || !formValues.email.trim()) {
      setNotice(messages.validationError);
      setNoticeType("error");
      return;
    }

    const token = sessionStorage.getItem("fpa_access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    const body = new FormData();

    body.append("name", formValues.name.trim());
    body.append("email", formValues.email.trim());
    body.append("dob", formValues.dob);
    body.append("nat", formValues.nat);
    body.append("gender", formValues.gender);
    body.append("country_code", formValues.countryCode);
    body.append("phone", formValues.phoneNumber.trim());
    body.append("disability", formValues.disability);
    body.append(
      "disability_notes",
      formValues.disability === "yes" ? formValues.disabilityNotes.trim() : "",
    );

    if (passportFile) body.append("pass_file", passportFile);

    if (currentPassword.trim() && newPassword.trim()) {
      body.append("current_password", currentPassword);
      body.append("password", newPassword);
    }

    setIsSaving(true);

    try {
      const result = await updateProfileRequest(token, body, locale);

      if (result.status === 401 || result.status === 403) {
        sessionStorage.removeItem("fpa_access_token");
        router.replace("/login");
        return;
      }

      if (!result.ok) {
        const errorBody = result.data as unknown as ApiErrorBody;
        setNotice(getApiErrorMessage(errorBody, messages.saveError));
        setNoticeType("error");
        return;
      }

      const updatedProfile = result.data?.data;

      if (updatedProfile) {
        const updatedValues = createFormValues(updatedProfile);
        setProfile(updatedProfile);
        setFormValues(updatedValues);
        setOriginalValues(updatedValues);
      } else {
        const refreshed = await getProfileRequest(token, locale);

        if (refreshed.ok && refreshed.data?.data) {
          const updatedValues = createFormValues(refreshed.data.data);
          setProfile(refreshed.data.data);
          setFormValues(updatedValues);
          setOriginalValues(updatedValues);
        } else {
          setOriginalValues({ ...formValues });
        }
      }

      setPassportFile(null);
      setCurrentPassword("");
      setNewPassword("");
      setShowCurrentPassword(false);
      setShowNewPassword(false);

      if (fileInputRef.current) fileInputRef.current.value = "";

      setNotice(result.data?.message || messages.saveSuccess);
      setNoticeType("success");
    } catch {
      setNotice(messages.saveError);
      setNoticeType("error");
    } finally {
      setIsSaving(false);
    }
  }

  const selectedNationalityExists = countries.some(
    (country) => String(country.id) === formValues.nat,
  );

  const selectedGenderExists = ["male", "female"].includes(
    formValues.gender.toLowerCase(),
  );

  const nationalityOptions: DropdownOption[] = [
    ...(formValues.nat && !selectedNationalityExists
      ? [
          {
            value: formValues.nat,
            label: `${messages.unknownNationality} (${formValues.nat})`,
          },
        ]
      : []),
    ...countries.map((country) => ({
      value: String(country.id),
      label: country.name,
    })),
  ];

  const genderOptions: DropdownOption[] = [
    ...(formValues.gender && !selectedGenderExists
      ? [
          {
            value: formValues.gender,
            label: `${messages.unknownGender} (${formValues.gender})`,
          },
        ]
      : []),
    { value: "male", label: messages.male },
    { value: "female", label: messages.female },
  ];

  const today = new Date();
  const maxDate = `${today.getFullYear()}-${String(
    today.getMonth() + 1,
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  if (isLoading) {
    return (
      <main className={styles.page} dir={isArabic ? "rtl" : "ltr"}>
        <div className={styles.loadingState}>
          <span className={styles.loader} />
          <p>{messages.loading}</p>
        </div>
      </main>
    );
  }

  if (error || !profile) {
    return (
      <main className={styles.page} dir={isArabic ? "rtl" : "ltr"}>
        <section className={styles.errorCard}>
          <div className={styles.errorIcon}>
            <Info size={22} />
          </div>
          <p className={styles.errorMessage}>{error || messages.loadError}</p>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={handleRetry}
          >
            <RefreshCw size={16} />
            {messages.retry}
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.page} dir={isArabic ? "rtl" : "ltr"}>
      {notice && (
        <div
          className={`${styles.toast} ${
            noticeType === "success" ? styles.toastSuccess : styles.toastError
          }`}
          role={noticeType === "error" ? "alert" : "status"}
          aria-live={noticeType === "error" ? "assertive" : "polite"}
        >
          <span className={styles.toastIcon} aria-hidden="true">
            {noticeType === "success" ? (
              <CheckCircle2 size={23} />
            ) : (
              <Info size={23} />
            )}
          </span>
          <p>{notice}</p>
          <button
            type="button"
            className={styles.toastClose}
            onClick={() => setNotice("")}
            aria-label={isArabic ? "إغلاق الرسالة" : "Dismiss notification"}
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className={styles.content}>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}>{messages.title}</h1>
            <p className={styles.pageSubtitle}>{messages.subtitle}</p>
          </div>
          <div className={styles.profileAvatar} aria-hidden="true">
            <UserRound size={28} strokeWidth={1.6} />
          </div>
        </header>

        <form className={styles.form} onSubmit={handleSubmit}>
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionIcon}>
                <UserRound size={19} />
              </div>
              <div>
                <h2 className={styles.sectionTitle}>
                  {messages.personalInformation}
                </h2>
                <p className={styles.sectionDescription}>
                  {messages.personalInformationDescription}
                </p>
              </div>
            </div>

            <div className={styles.fieldsGrid}>
              {/* Row 1: Name + Email */}
              <div className={styles.field}>
                <label htmlFor="profile-name">{messages.fullName}</label>
                <div className={styles.inputWrap}>
                  <UserRound size={17} aria-hidden="true" />
                  <input
                    id="profile-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={formValues.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="profile-email">{messages.email}</label>
                <div className={styles.inputWrap}>
                  <Mail size={17} aria-hidden="true" />
                  <input
                    id="profile-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={formValues.email}
                    onChange={(event) =>
                      updateField("email", event.target.value)
                    }
                    required
                  />
                </div>
              </div>

              {/* Row 2: Nationality + Date of Birth */}
              <div className={styles.field}>
                <label htmlFor="profile-nationality">
                  {messages.nationality}
                </label>
                <CustomDropdown
                  id="profile-nationality"
                  value={formValues.nat}
                  placeholder={
                    isLoadingCountries
                      ? messages.loading
                      : messages.selectNationality
                  }
                  options={nationalityOptions}
                  isArabic={isArabic}
                  disabled={isLoadingCountries || hasCountryError}
                  onChange={(value) => updateField("nat", value)}
                />
                {hasCountryError && (
                  <p className={styles.fieldHint}>
                    {messages.nationalityLoadError}
                  </p>
                )}
              </div>

              <div className={styles.field}>
                <label htmlFor="profile-dob">
                  {isArabic ? "تاريخ الميلاد" : "Date of Birth"}
                </label>
                <div className={styles.inputWrap}>
                  <input
                    id="profile-dob"
                    name="dob"
                    type="date"
                    autoComplete="bday"
                    value={formValues.dob}
                    onChange={(event) => updateField("dob", event.target.value)}
                    max={maxDate}
                  />
                </div>
              </div>

              {/* Row 3: Phone Number + Country Code */}
              <div className={styles.phoneFieldsRow}>
                <div className={styles.field}>
                  <label htmlFor="profile-phone">
                    {messages.phoneNumber}
                  </label>

                  <div className={styles.inputWrap}>
                    <Phone size={17} aria-hidden="true" />

                    <input
                      id="profile-phone"
                      name="phoneNumber"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel-national"
                      maxLength={20}
                      value={formValues.phoneNumber}
                      onChange={(event) =>
                        updateField("phoneNumber", event.target.value.slice(0, 20))
                      }
                    />
                  </div>
                </div>

                <div
                  className={`${styles.field} ${styles.countryCodeField}`}
                >
                  <label htmlFor="profile-country-code">
                    {messages.countryCode}
                  </label>

                  <CountryCodeDropdown
                    id="profile-country-code"
                    value={formValues.countryCode}
                    placeholder={isArabic ? "كود الدولة" : "Code"}
                    isArabic={isArabic}
                    onChange={(value) => updateField("countryCode", value)}
                  />
                </div>
              </div>

              {/* Row 4: Gender + Disability */}

              <div className={`${styles.field} ${styles.radioField}`}>
                <label className={styles.fieldLabel}>
                  <Accessibility size={17} aria-hidden="true" />
                  {messages.disability}
                </label>
                <div className={styles.radioGroup}>
                  <label className={styles.radioOption}>
                    <input
                      type="radio"
                      name="disability"
                      value="yes"
                      checked={formValues.disability === "yes"}
                      onChange={() => updateField("disability", "yes")}
                    />
                    <span>{messages.yes}</span>
                  </label>
                  <label className={styles.radioOption}>
                    <input
                      type="radio"
                      name="disability"
                      value="no"
                      checked={formValues.disability === "no"}
                      onChange={() => {
                        updateField("disability", "no");
                        updateField("disabilityNotes", "");
                      }}
                    />
                    <span>{messages.no}</span>
                  </label>
                </div>
              </div>

              <div className={`${styles.field} ${styles.radioField}`}>
                <label className={styles.fieldLabel}>
                  {messages.gender}
                </label>
                <div className={styles.radioGroup}>
                  {genderOptions.map((option) => (
                    <label
                      key={option.value}
                      className={styles.radioOption}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={option.value}
                        checked={formValues.gender === option.value}
                        onChange={() => updateField("gender", option.value)}
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {formValues.disability === "yes" && (
                <div className={`${styles.field} ${styles.disabilityNotesField}`}>
                  <label htmlFor="profile-disability-notes">
                    {messages.disabilityNotes}
                  </label>
                  <textarea
                    id="profile-disability-notes"
                    name="disabilityNotes"
                    rows={3}
                    value={formValues.disabilityNotes}
                    onChange={(event) =>
                      updateField("disabilityNotes", event.target.value)
                    }
                    placeholder={messages.disabilityNotesPlaceholder}
                  />
                </div>
              )}
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionIcon}>
                <LockKeyhole size={19} />
              </div>
              <div>
                <h2 className={styles.sectionTitle}>
                  {isArabic ? "تغيير كلمة المرور" : "Change Password"}
                </h2>
                <p className={styles.sectionDescription}>
                  {messages.passwordDescription}
                </p>
              </div>
            </div>

            <div className={styles.fieldsGrid}>
              <div className={styles.field}>
                <label htmlFor="profile-current-password">
                  {messages.currentPassword}
                </label>
                <div className={styles.inputWrap}>
                  <LockKeyhole size={17} aria-hidden="true" />
                  <input
                    id="profile-current-password"
                    name="current_password"
                    type={showCurrentPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(event) => {
                      setCurrentPassword(event.target.value);
                      setNotice("");
                    }}
                  />
                  <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() =>
                      setShowCurrentPassword((current) => !current)
                    }
                    aria-label={
                      showCurrentPassword
                        ? messages.hidePassword
                        : messages.showPassword
                    }
                  >
                    {showCurrentPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="profile-new-password">
                  {messages.newPassword}
                </label>
                <div className={styles.inputWrap}>
                  <LockKeyhole size={17} aria-hidden="true" />
                  <input
                    id="profile-new-password"
                    name="password"
                    type={showNewPassword ? "text" : "password"}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) => {
                      setNewPassword(event.target.value);
                      setNotice("");
                    }}
                  />
                  <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() => setShowNewPassword((current) => !current)}
                    aria-label={
                      showNewPassword
                        ? messages.hidePassword
                        : messages.showPassword
                    }
                  >
                    {showNewPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionIcon}>
                <FileCheck2 size={19} />
              </div>
              <div>
                <h2 className={styles.sectionTitle}>
                  {messages.passportSection}
                </h2>
                <p className={styles.sectionDescription}>
                  {messages.passportDescription}
                </p>
              </div>
            </div>

            <div className={styles.passportCard}>
              <div className={styles.passportIcon}>
                <FileCheck2 size={22} />
              </div>

              <div className={styles.passportDetails}>
                <span className={styles.passportName}>
                  {passportFile
                    ? `${messages.passportSelectedFile}: ${passportFile.name}`
                    : profile.hasPassFile
                      ? messages.passportUploaded
                      : messages.passportNotUploaded}
                </span>
                <span className={styles.passportDescription}>
                  {messages.passportFileTypes}
                </span>
              </div>

              {passportFile ? (
                <button
                  type="button"
                  className={styles.removeFileButton}
                  onClick={handleRemovePassport}
                  aria-label={messages.passportRemoveFile}
                >
                  <X size={16} />
                  {messages.passportRemoveFile}
                </button>
              ) : (
                <span
                  className={
                    profile.hasPassFile
                      ? styles.statusUploaded
                      : styles.statusMissing
                  }
                >
                  {profile.hasPassFile ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    <Info size={15} />
                  )}
                  {profile.hasPassFile
                    ? messages.passportUploaded
                    : messages.passportNotUploaded}
                </span>
              )}
            </div>

            <input
              ref={fileInputRef}
              id="profile-passport-file"
              className={styles.fileInput}
              type="file"
              accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
              onChange={handlePassportChange}
            />

            <label
              htmlFor="profile-passport-file"
              className={styles.uploadButton}
            >
              <Upload size={16} />
              {profile.hasPassFile || passportFile
                ? messages.passportReplaceFile
                : messages.passportChooseFile}
              <span className={styles.uploadArrow}>↗</span>
            </label>

            {fileError && (
              <p className={styles.fieldError} role="alert">
                {fileError}
              </p>
            )}
          </section>

          {isDirty && (
            <p className={styles.unsavedNotice}>
              <Info size={15} />
              {messages.unsavedChanges}
            </p>
          )}

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={handleCancelChanges}
              disabled={!isDirty || isSaving}
            >
              <RotateCcw size={16} />
              {messages.cancelChanges}
            </button>

            <button
              type="submit"
              className={styles.mainButton}
              disabled={!isDirty || isSaving || isLoadingCountries}
              aria-busy={isSaving}
            >
              <span className={styles.topKey} />
              <span className={styles.buttonText}>
                {isSaving ? messages.saving : messages.saveChanges}
              </span>
              <span className={styles.bottomKey1} />
              <span className={styles.bottomKey2} />
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}