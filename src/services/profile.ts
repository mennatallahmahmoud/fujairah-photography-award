
import { BASE_URL } from "@/services/api";

export type ProfileUser = {
  id: number;
  name: string;
  dob: string | null;
  email: string;
  phone: string | null;
  countryCode: string | null;
  phoneNumber: string | null;
  nat: number | string | null;
  gender: string | null;
  disability: string | null;
  disabilityNotes: string | null;
  passFile: string | null;
  hasPassFile: boolean;
};

export type ProfileResponse = {
  data: ProfileUser;
  message?: string;
};

export type ProfileApiResult = {
  ok: boolean;
  status: number;
  data: ProfileResponse;
};

function getApiBaseUrl() {
  return BASE_URL.replace(/\/+$/, "");
}

async function parseResponse<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    return {} as T;
  }
}

export async function getProfileRequest(
  token: string,
  lang: "en" | "ar",
): Promise<ProfileApiResult> {
  const response = await fetch(
    `${getApiBaseUrl()}/api/v1/auth/me?lang=${lang}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    },
  );

  const data = await parseResponse<ProfileResponse>(response);

  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}

export async function updateProfileRequest(
  token: string,
  formData: FormData,
  lang: "en" | "ar",
): Promise<ProfileApiResult> {
  const response = await fetch(
    `${getApiBaseUrl()}/api/v1/auth/profile?lang=${lang}`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: formData,
      cache: "no-store",
    },
  );

  const data = await parseResponse<ProfileResponse>(response);

  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}
