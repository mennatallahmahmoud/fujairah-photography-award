
import { BASE_URL } from "../api";

export type AIAward = {
  id: number;
  title: string;
  image: string | null;
  attachment: string | null;
  category: string | null;
  short: string | null;
  date: string | null;
  details: string | null;
  link: string | null;
  slug: string | null;
  views: number;
  at_home: string | null;
};

type AIAwardResponse = {
  data: AIAward;
};

export async function getAIAward(
  locale: "en" | "ar",
): Promise<AIAward> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/award/ai-award?lang=en`
      : `${BASE_URL}/api/v1/award/ai-award`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch AI Award: ${response.status}`,
    );
  }

  const result: AIAwardResponse = await response.json();

  return result.data;
}


export type AIAwardRegistrationResponse = {
  message?: string;
  data?: unknown;
};

export async function registerAIAward(
  formData: FormData,
): Promise<{
  ok: boolean;
  status: number;
  data: AIAwardRegistrationResponse | null;
}> {
  const response = await fetch(`${BASE_URL}/api/v1/ai-award`, {
    method: "POST",
    body: formData,
    headers: {
      Accept: "application/json",
    },
  });

  const data = (await response
    .json()
    .catch(() => null)) as AIAwardRegistrationResponse | null;

  return {
    ok: response.ok,
    status: response.status,
    data,
  };
}

