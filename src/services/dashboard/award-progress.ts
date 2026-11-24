import { BASE_URL } from "@/services/api";

export type AwardProgress = {
  name: string;
  screening: string | null;
  judging: string | null;
  winners: string | null;
};

type AwardProgressResponse = {
  data: AwardProgress;
};

export async function getAwardProgress(): Promise<AwardProgress> {
  const baseUrl = BASE_URL.replace(/\/+$/, "");
  const url = `${baseUrl}/api/v1/award-progress`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    cache: "no-store",
  });

  const body = await response.text();

  let result: AwardProgressResponse;

  try {
    result = JSON.parse(body) as AwardProgressResponse;
  } catch {
    throw new Error("INVALID_RESPONSE");
  }

  if (!response.ok) {
    throw new Error(`API_ERROR_${response.status}`);
  }

  if (!result.data || typeof result.data !== "object") {
    throw new Error("INVALID_RESPONSE");
  }

  return result.data;
}