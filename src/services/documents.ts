import { BASE_URL } from "@/services/api";

export type DocumentItem = {
  id: number;
  title: string;
  fileName: string;
  uploadedAt: string;
  url: string;
};

export type DocumentsApiResponse = {
  data?: DocumentItem[] | DocumentItem;
  message?: string;
  errors?: Record<string, string[]>;
};

export type DocumentsRequestResult = {
  ok: boolean;
  status: number;
  data: DocumentsApiResponse;
};

function getDocumentsEndpoint(): string {
  return `${BASE_URL.replace(/\/+$/, "")}/api/v1/documents`;
}

async function parseResponse(
  response: Response,
): Promise<DocumentsApiResponse> {
  try {
    const result: unknown = await response.json();

    if (result && typeof result === "object") {
      return result as DocumentsApiResponse;
    }

    return {};
  } catch {
    return {};
  }
}

export async function getDocumentsRequest(
  token: string,
): Promise<DocumentsRequestResult> {
  const response = await fetch(getDocumentsEndpoint(), {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  return {
    ok: response.ok,
    status: response.status,
    data: await parseResponse(response),
  };
}

export async function createDocumentRequest(
  token: string,
  name: string,
  file: File,
): Promise<DocumentsRequestResult> {
  const formData = new FormData();

  formData.append("name", name);
  formData.append("file", file);

  const response = await fetch(getDocumentsEndpoint(), {
    method: "POST",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  return {
    ok: response.ok,
    status: response.status,
    data: await parseResponse(response),
  };
}

export type DocumentDownloadResult = {
  ok: boolean;
  status: number;
  blob?: Blob;
  message?: string;
};

export async function downloadDocumentRequest(
  token: string,
  id: number,
): Promise<DocumentDownloadResult> {
  const response = await fetch(
    `${getDocumentsEndpoint()}/${id}/download`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "*/*",
      },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    const errorData = await parseResponse(response);

    return {
      ok: false,
      status: response.status,
      message: errorData.message,
    };
  }

  return {
    ok: true,
    status: response.status,
    blob: await response.blob(),
  };
}
