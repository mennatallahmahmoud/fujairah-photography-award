
import { BASE_URL } from "@/services/api";

export type ParticipationTopic = {
  id: number;
  name: string;
};

export type ParticipationSeason = {
  id: number;
  name: string;
  isActive: boolean;
};

export type ParticipationCountry = {
  id: number;
  name: string;
};

export type ParticipationFile = {
  name: string;
  url: string;
};

export type ParticipationFiles = {
  pic1?: ParticipationFile | null;
  pic2?: ParticipationFile | null;
  pic3?: ParticipationFile | null;
  profile_pic?: ParticipationFile | null;
  dec_file?: ParticipationFile | null;
};

export type AllParticipationItem = {
  id: number;
  code: number | string;
  season?: ParticipationSeason | null;
  topic?: ParticipationTopic | null;
  country?: ParticipationCountry | null;
  city?: string | null;
  address?: string | null;
  isAmateur?: boolean;
  hasParticipatedBefore?: boolean;
  isSelected?: boolean;
  isWinner?: boolean;
  notes?: string | null;
  submittedAt?: string | null;
  updatedAt?: string | null;
  status?: string | null;
  files?: ParticipationFiles | null;
};

export type AllParticipationResponse = {
  message?: string;
  data?: AllParticipationItem[];
  errors?: Record<string, string[]>;
};

export type AllParticipationResult = {
  ok: boolean;
  status: number;
  data: AllParticipationResponse;
};

export type ParticipationDetailsResponse = {
  message?: string;
  data?: AllParticipationItem;
  errors?: Record<string, string[]>;
};

export type ParticipationDetailsResult = {
  ok: boolean;
  status: number;
  data: ParticipationDetailsResponse;
};

async function parseResponse<T>(response: Response): Promise<T> {
  try {
    return (await response.json()) as T;
  } catch {
    return {} as T;
  }
}

export async function getAllParticipationRequest(
  token: string,
  lang: "en" | "ar",
): Promise<AllParticipationResult> {
  const response = await fetch(
    `${BASE_URL}/api/v1/participation?lang=${lang}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    },
  );

  return {
    ok: response.ok,
    status: response.status,
    data: await parseResponse<AllParticipationResponse>(response),
  };
}

export async function getParticipationDetailsRequest(
  id: number | string,
  token: string,
  lang: "en" | "ar",
): Promise<ParticipationDetailsResult> {
  const response = await fetch(
    `${BASE_URL}/api/v1/participation/${encodeURIComponent(String(id))}?lang=${lang}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    },
  );

  return {
    ok: response.ok,
    status: response.status,
    data: await parseResponse<ParticipationDetailsResponse>(response),
  };
}
