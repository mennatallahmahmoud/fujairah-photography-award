"use client";

import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import {
  CheckCircle2,
  Download,
  FileText,
  RefreshCw,
  UploadCloud,
} from "lucide-react";

import {
  createDocumentRequest,
  downloadDocumentRequest,
  getDocumentsRequest,
  type DocumentItem,
} from "@/services/dashboard/documents";

import enMessages from "@/messages/en.json";
import arMessages from "@/messages/ar.json";

import styles from "./DocumentsPage.module.css";

type Locale = "en" | "ar";

type Messages = {
  title: string;
  description: string;
  documentName: string;
  documentNamePlaceholder: string;
  file: string;
  chooseFile: string;
  noFileSelected: string;
  allowedFiles: string;
  save: string;
  saving: string;
  uploadSuccess: string;
  uploadError: string;
  requiredFields: string;
  invalidFileType: string;
  documentsList: string;
  uploadedAt: string;
  actions: string;
  download: string;
  downloading: string;
  downloadError: string;
  loading: string;
  empty: string;
  error: string;
  retry: string;
  unavailable: string;
  duplicateDocument: string;
  duplicateFile: string
};

function isAllowedFile(file: File): boolean {
  const allowedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/bmp",
    "image/svg+xml",
    "image/avif",
    "image/tiff",
  ];

  const allowedExtensions = /\.(pdf|jpe?g|png|gif|webp|bmp|svg|avif|tiff?)$/i;

  return (
    allowedTypes.includes(file.type) ||
    allowedExtensions.test(file.name)
  );
}

function formatDate(value: string, locale: Locale): string {
  if (!value) return "";

  const normalizedValue =
    value.includes(" ") && !value.includes("T")
      ? value.replace(" ", "T")
      : value;

  const date = new Date(normalizedValue);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(
    locale === "ar" ? "ar-EG" : "en-GB",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
    },
  ).format(date);
}

function getFileExtension(fileName: string): string {
  const match = fileName.match(/\.[a-z0-9]+$/i);
  return match?.[0] || "";
}

function getDownloadName(document: DocumentItem): string {
  const originalName = document.fileName?.trim();

  if (originalName) {
    return originalName;
  }

  const extension = getFileExtension(document.fileName || "");

  return `document-${document.id}${extension}`;
}

export default function DocumentsPage() {
  const router = useRouter();
  const currentLocale = useLocale();

  const locale: Locale = currentLocale === "ar" ? "ar" : "en";

  const messages = (
    locale === "ar"
      ? arMessages.dashboard.documents
      : enMessages.dashboard.documents
  ) as Messages;

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [title, setTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadDocuments() {
      setLoading(true);
      setError("");

      const token = sessionStorage.getItem("fpa_access_token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const result = await getDocumentsRequest(token);

        if (cancelled) return;

        if (result.status === 401 || result.status === 403) {
          router.replace("/login");
          return;
        }

        if (!result.ok) {
          console.error("Failed to load documents:", result.data);
          setError(result.data.message || messages.error);
          return;
        }

        if (!Array.isArray(result.data.data)) {
          console.error(
            "Unexpected documents response:",
            result.data,
          );
          setError(messages.error);
          return;
        }

        setDocuments(result.data.data);
      } catch (requestError) {
        if (cancelled) return;

        console.error("Documents request failed:", requestError);
        setError(messages.error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadDocuments();

    return () => {
      cancelled = true;
    };
  }, [locale, router, retryKey, messages.error]);

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0] || null;

    setFormError("");
    setSuccessMessage("");

    if (file && !isAllowedFile(file)) {
      setSelectedFile(null);
      setFormError(messages.invalidFileType);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      return;
    }

    setSelectedFile(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setFormError("");
    setSuccessMessage("");

    const trimmedTitle = title.trim();

    if (!trimmedTitle || !selectedFile) {
      setFormError(messages.requiredFields);
      return;
    }

    if (!isAllowedFile(selectedFile)) {
      setFormError(messages.invalidFileType);
      return;
    }

    
    const normalizedTitle = trimmedTitle.trim().toLocaleLowerCase();
    const normalizedFileName = selectedFile.name.trim().toLocaleLowerCase();

    const isDuplicate = documents.some((document) => {
      const existingTitle = document.title?.trim().toLocaleLowerCase();
      const existingFileName = document.fileName
        ?.trim()
        .toLocaleLowerCase();

      return (
        existingTitle === normalizedTitle ||
        existingFileName === normalizedFileName
      );
    });

    if (isDuplicate) {
      setFormError(messages.duplicateDocument);
      return;
    }


    const token = sessionStorage.getItem("fpa_access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setSaving(true);

    try {
      const result = await createDocumentRequest(
        token,
        trimmedTitle,
        selectedFile,
      );

      if (result.status === 401 || result.status === 403) {
        router.replace("/login");
        return;
      }

      if (!result.ok) {
        console.error("Failed to upload document:", result.data);

        const response = result.data as {
          message?: string;
          data?: {
            title?: string;
          };
        };

        if (
          response.data?.title &&
          response.message?.includes("الملف مرفوع بالفعل")
        ) {
          setFormError(
            messages.duplicateFile.replace(
              "{fileName}",
              response.data.title
            )
          );
        } else {
          setFormError(messages.uploadError);
        }

        return;
      }

      setTitle("");
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setSuccessMessage(messages.uploadSuccess);

      const refreshedResult = await getDocumentsRequest(token);

      if (
        refreshedResult.status === 401 ||
        refreshedResult.status === 403
      ) {
        router.replace("/login");
        return;
      }

      if (
        refreshedResult.ok &&
        Array.isArray(refreshedResult.data.data)
      ) {
        setDocuments(refreshedResult.data.data);
      } else {
        // The upload succeeded even if refreshing the list failed.
        setRetryKey((previous) => previous + 1);
      }
    } catch (requestError) {
      console.error("Document upload failed:", requestError);
      setFormError(messages.uploadError);
    } finally {
      setSaving(false);
    }
  }

  async function handleDownload(document: DocumentItem) {
    if (downloadingId !== null) return;

    const token = sessionStorage.getItem("fpa_access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    setDownloadingId(document.id);

    try {
      const result = await downloadDocumentRequest(
        token,
        document.id,
      );

      if (result.status === 401 || result.status === 403) {
        router.replace("/login");
        return;
      }

      if (!result.ok || !result.blob) {
        console.error(
          "Failed to download document:",
          result.message,
        );
        window.alert(result.message || messages.downloadError);
        return;
      }

      const objectUrl = URL.createObjectURL(result.blob);
      const anchor = window.document.createElement("a");

      anchor.href = objectUrl;
      anchor.download = getDownloadName(document);
      anchor.style.display = "none";

      window.document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1000);
    } catch (requestError) {
      console.error("Document download failed:", requestError);
      window.alert(messages.downloadError);
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <main
      className={styles.page}
      dir={locale === "ar" ? "rtl" : "ltr"}
    >
      <div className={styles.container}>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.title}>{messages.title}</h1>
            <p className={styles.description}>
              {messages.description}
            </p>
          </div>
        </header>

        <section
          className={styles.formCard}
          aria-label={messages.title}
        >
            <form onSubmit={handleSubmit} noValidate>
            <div className={styles.formGrid}>
                <div className={styles.field}>
                <label
                    className={styles.label}
                    htmlFor="document-title"
                >
                    {messages.documentName}
                </label>

                <input
                    id="document-title"
                    className={styles.textInput}
                    type="text"
                    value={title}
                    onChange={(event) => {
                    setTitle(event.target.value);
                    setFormError("");
                    setSuccessMessage("");
                    }}
                    placeholder={messages.documentNamePlaceholder}
                    maxLength={255}
                    disabled={saving}
                    required
                />
                </div>

                <div className={styles.field}>
                <label
                    className={styles.label}
                    htmlFor="document-file"
                >
                    {messages.file}
                </label>

                <div className={styles.fileControl}>
                    <input
                    ref={fileInputRef}
                    id="document-file"
                    className={styles.fileInput}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.bmp,.svg,.avif,.tif,.tiff,application/pdf,image/*"
                    onChange={handleFileChange}
                    disabled={saving}
                    required
                    />

                    <span className={styles.fileName}>
                    {selectedFile?.name || messages.noFileSelected}
                    </span>

                    <button
                    type="button"
                    className={styles.chooseFileButton}
                    onClick={() => fileInputRef.current?.click()}
                    disabled={saving}
                    >
                    {messages.chooseFile}
                    </button>
                </div>

                <p className={styles.fieldHint}>
                    {messages.allowedFiles}
                </p>
                </div>

                <div className={styles.inlineFormActions}>
                    <button
                    type="submit"
                    className={styles.mainButton}
                    disabled={saving}
                    aria-busy={saving}
                    >
                    <span className={styles.topKey} />

                    <span className={styles.buttonText}>
                        {saving ? (
                        <>
                            <RefreshCw
                            size={17}
                            className={styles.spinning}
                            aria-hidden="true"
                            />
                            {messages.saving}
                        </>
                        ) : (
                        <>
                            <UploadCloud size={17} aria-hidden="true" />
                            {messages.save}
                        </>
                        )}
                    </span>

                    <span className={styles.bottomKey1} />
                    <span className={styles.bottomKey2} />
                    </button>
                </div>
            </div>

            {formError && (
                <p className={styles.formError} role="alert">
                {formError}
                </p>
            )}

            {successMessage && (
                <p className={styles.successMessage} role="status">
                <CheckCircle2 size={17} aria-hidden="true" />
                {successMessage}
                </p>
            )}
            </form>
        </section>

        <section
          className={styles.tableCard}
          aria-label={messages.documentsList}
        >
          <div className={styles.tableHeader}>
            <h2 className={styles.tableTitle}>
              {messages.documentsList}
            </h2>

            {!loading && !error && (
              <span className={styles.count}>
                {documents.length}
              </span>
            )}
          </div>

          {loading ? (
            <div className={styles.state} role="status">
              <RefreshCw
                size={23}
                className={styles.spinning}
                aria-hidden="true"
              />
              <p>{messages.loading}</p>
            </div>
          ) : error ? (
            <div className={styles.state}>
              <FileText
                size={25}
                className={styles.stateIcon}
                aria-hidden="true"
              />
              <p>{error}</p>

              <button
                type="button"
                className={styles.retryButton}
                onClick={() => setRetryKey((value) => value + 1)}
              >
                <RefreshCw size={15} aria-hidden="true" />
                {messages.retry}
              </button>
            </div>
          ) : documents.length === 0 ? (
            <div className={styles.state}>
              <FileText
                size={25}
                className={styles.stateIcon}
                aria-hidden="true"
              />
              <p>{messages.empty}</p>
            </div>
          ) : (
            <div className={styles.tableScroll}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.nameHeader}>
                      {messages.documentName}
                    </th>
                    <th className={styles.dateHeader}>
                      {messages.uploadedAt}
                    </th>
                    <th className={styles.actionsHeader}>
                      {messages.actions}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {documents.map((document) => (
                    <tr key={document.id}>
                      <td className={styles.nameCell}>
                        <div className={styles.documentName}>
                          <span className={styles.fileIcon}>
                            <FileText
                              size={19}
                              aria-hidden="true"
                            />
                          </span>

                          <div className={styles.documentText}>
                            <span className={styles.documentTitle}>
                              {document.title || messages.unavailable}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className={styles.dateCell}>
                        {document.uploadedAt
                          ? formatDate(document.uploadedAt, locale)
                          : messages.unavailable}
                      </td>

                      <td className={styles.actionsCell}>
                        <button
                          type="button"
                          className={styles.downloadButton}
                          onClick={() => void handleDownload(document)}
                          disabled={downloadingId !== null}
                          aria-label={`${messages.download}: ${document.title}`}
                          title={messages.download}
                        >
                          {downloadingId === document.id ? (
                            <RefreshCw
                              size={17}
                              className={styles.spinning}
                              aria-hidden="true"
                            />
                          ) : (
                            <Download
                              size={18}
                              aria-hidden="true"
                            />
                          )}

                          <span className={styles.downloadLabel}>
                            {downloadingId === document.id
                              ? messages.downloading
                              : messages.download}
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
