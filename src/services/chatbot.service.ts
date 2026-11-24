
import { BASE_URL } from "./api";

/* =========================
   Types
========================= */

export type FaqLocale = "ar" | "en";

export type FaqSuggestion = {
  id: number;
  question: string;
};

export type FaqAnswer = {
  question: string;
  answer: string;
};

export type FaqInitialData = {
  suggestions: FaqSuggestion[];
};

export type FaqAskResult = {
  matched: boolean;
  question: FaqAnswer | null;
  suggestions: FaqSuggestion[];
  type?: string;
};

export type FaqFeedbackResult = {
  suggestions: FaqSuggestion[];
};

/* =========================
   Helpers
========================= */

function getLanguageQuery(locale: FaqLocale): string {
  return locale === "en" ? "?lang=en" : "";
}

async function handleApiResponse<T>(response: Response): Promise<T> {
  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result?.message || `Request failed with status ${response.status}`,
    );
  }

  return result as T;
}

/* =========================
   Get Initial Chatbot Data
========================= */

export async function getFaqInitialData(
  locale: FaqLocale,
): Promise<FaqInitialData> {
  const response = await fetch(
    `${BASE_URL}/api/v1/chatbot/questions${getLanguageQuery(locale)}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    },
  );

  const result = await handleApiResponse<{
    data: FaqSuggestion[];
  }>(response);

  return {
    suggestions: result.data || [],
  };
}

/* =========================
   Ask FAQ Question
========================= */

export async function askFaqQuestion(
  locale: FaqLocale,
  question: string,
  _questionId?: number,
): Promise<FaqAskResult> {
  const response = await fetch(
    `${BASE_URL}/api/v1/chatbot${getLanguageQuery(locale)}`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: question,
      }),
    },
  );

  const result = await handleApiResponse<{
    data?: {
      answer?: string | null;
      question?: string | null;
      suggestions?: FaqSuggestion[];
      type?: string;
    };
  }>(response);

  const data = result.data;

  const matched =
    typeof data?.question === "string" &&
    Boolean(data.question.trim()) &&
    typeof data?.answer === "string" &&
    Boolean(data.answer.trim());

  return {
    matched,
    question: matched
      ? {
          question: data!.question!,
          answer: data!.answer!,
        }
      : null,
    suggestions: data?.suggestions || [],
    type: data?.type,
  };
}

/* =========================
   Submit Feedback
========================= */


export async function submitFaqFeedback(
  _locale: FaqLocale,
  _questionId: number,
  _isHelpful: boolean,
): Promise<FaqFeedbackResult> {
  return {
    suggestions: [],
  };
}
