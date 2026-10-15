
import { BASE_URL } from "@/services/api";

export type ParticipationCountry = {
  id: number;
  code: string;
  name: string;
};

export type ParticipationTopic = {
  id: number;
  name: string;
};

export type ParticipationFormData = {
  topics: ParticipationTopic[];
  countries: ParticipationCountry[];
};

export type ParticipationApiResponse = {
  message?: string;
  data?: {
    id: number;
    code: string;
    seasonId: number;
    topicId: string | number;
  };
  errors?: Record<string, string[]>;
};

export type ParticipationResult<T> = {
  ok: boolean;
  status: number;
  data: T;
};

async function request<T>(
  url: string,
  options: RequestInit,
): Promise<ParticipationResult<T>> {
  const response = await fetch(url, options);

  let data: T;

  try {
    data = (await response.json()) as T;
  } catch {
    data = {} as T;
  }

  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}

function authHeaders(token: string) {
  return {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export function getParticipationFormDataRequest(
  token: string,
  lang: "en" | "ar",
) {
  return request<ParticipationFormData>(
    `${BASE_URL}/api/v1/participation/form-data?lang=${lang}`,
    {
      method: "GET",
      headers: authHeaders(token),
      cache: "no-store",
    },
  );
}

export type ParticipationPayload = {
  country: number;
  city: string;
  address: string;
  t_id: number;
  is_part: "yes" | "no";
  amateur: "yes" | "no";
  pic1: File;
  pic2: File;
  pic3: File;
  profile_pic: File;
  dec_file: File;
  declaration: true;
  terms: true;
};

export function submitParticipationRequest(
  payload: ParticipationPayload,
  token: string,
  lang: "en" | "ar",
) {
  const formData = new FormData();

  formData.append("country", String(payload.country));
  formData.append("city", payload.city.trim());
  formData.append("address", payload.address.trim());
  formData.append("t_id", String(payload.t_id));
  formData.append("is_part", payload.is_part);
  formData.append("amateur", payload.amateur);

  formData.append("pic1", payload.pic1);
  formData.append("pic2", payload.pic2);
  formData.append("pic3", payload.pic3);
  formData.append("profile_pic", payload.profile_pic);
  formData.append("dec_file", payload.dec_file);

  formData.append("declaration", "true");
  formData.append("terms", "true");

  return request<ParticipationApiResponse>(
    `${BASE_URL}/api/v1/participation?lang=${lang}`,
    {
      method: "POST",
      headers: authHeaders(token),
      body: formData,
    },
  );
}
