
import { BASE_URL } from "../api";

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
  termsFile?: string | null;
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

export type ExistingParticipationFile = {
  name: string;
  url: string;
};

export type ParticipationDetails = {
  id: number;
  code: number;
  country: {
    id: number;
    name: string;
  };
  city: string;
  address: string;
  topic: {
    id: number;
    name: string;
  };
  hasParticipatedBefore: boolean;
  isAmateur: boolean;
  files: Partial<Record<
    "pic1" | "pic2" | "pic3" | "profile_pic" | "dec_file",
    ExistingParticipationFile | null
  >>;
};

export type ParticipationDetailsResponse = {
  data: ParticipationDetails;
  message?: string;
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

export function getParticipationDetailsRequest(
  id: number,
  token: string,
  lang: "en" | "ar",
) {
  return request<ParticipationDetailsResponse>(
    `${BASE_URL}/api/v1/participation/${id}?lang=${lang}`,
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
  pic1: File | null;
  pic2: File | null;
  pic3: File | null;
  profile_pic: File | null;
  dec_file: File | null;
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

  if (payload.pic1) formData.append("pic1", payload.pic1);
  if (payload.pic2) formData.append("pic2", payload.pic2);
  if (payload.pic3) formData.append("pic3", payload.pic3);
  if (payload.profile_pic) {
    formData.append("profile_pic", payload.profile_pic);
  }
  if (payload.dec_file) {
    formData.append("dec_file", payload.dec_file);
  }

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

export function updateParticipationRequest(
  id: number,
  payload: ParticipationPayload,
  token: string,
  lang: "en" | "ar",
) {
  const formData = new FormData();

  formData.append("_method", "PUT");

  formData.append("country", String(payload.country));
  formData.append("city", payload.city.trim());
  formData.append("address", payload.address.trim());
  formData.append("t_id", String(payload.t_id));
  formData.append("is_part", payload.is_part);
  formData.append("amateur", payload.amateur);

  if (payload.pic1) formData.append("pic1", payload.pic1);
  if (payload.pic2) formData.append("pic2", payload.pic2);
  if (payload.pic3) formData.append("pic3", payload.pic3);
  if (payload.profile_pic) {
    formData.append("profile_pic", payload.profile_pic);
  }
  if (payload.dec_file) {
    formData.append("dec_file", payload.dec_file);
  }

  formData.append("declaration", "true");
  formData.append("terms", "true");

  return request<ParticipationApiResponse>(
    `${BASE_URL}/api/v1/participation/${id}?lang=${lang}`,
    {
      method: "POST",
      headers: authHeaders(token),
      body: formData,
    },
  );
}