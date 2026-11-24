import { BASE_URL } from "@/services/api";

export type ParticipationResult = {
  selected: boolean;
  rank: number | null;
  bestWork: boolean;
  message: string;
};

export type ParticipationStatusItem = {
  id: number;
  code: number | string;
  submittedAt: string | null;
  topic: {
    id: number;
    name: string;
  } | null;
  porder: number;
  winners: string | null;
  winnersConfirmed: string | null;
  result: ParticipationResult | null;
};

type ParticipationStatusResponse = {
  data: ParticipationStatusItem[];
};

export async function getParticipationStatus(
  locale: "en" | "ar",
): Promise<ParticipationStatusItem[]> {
  const token = sessionStorage.getItem("fpa_access_token");

  if (!token) {
    throw new Error("UNAUTHENTICATED");
  }

  const baseUrl = BASE_URL.replace(/\/+$/, "");
  const url = `${baseUrl}/api/v1/participation/status?lang=${locale}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const body = await response.text();

  let result: ParticipationStatusResponse;

  try {
    result = JSON.parse(body) as ParticipationStatusResponse;
  } catch {
    throw new Error("INVALID_RESPONSE");
  }

  if (!response.ok) {
    throw new Error(
      response.status === 401
        ? "UNAUTHENTICATED"
        : `API_ERROR_${response.status}`,
    );
  }

  if (!Array.isArray(result.data)) {
    throw new Error("INVALID_RESPONSE");
  }

  return result.data;
}