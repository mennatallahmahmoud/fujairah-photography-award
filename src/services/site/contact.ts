import { BASE_URL } from "../api";

export type ContactMessagePayload = {
  user_name: string;
  user_mail: string;
  subject: string;
  phone: string;
  message: string;
};

export type ContactMessageResponse = {
  message: string;
  data: ContactMessagePayload & {
    add_date: string;
  };
};

export type ContactApiError = Error & {
  fieldErrors?: Record<string, string[]>;
};

export async function sendContactMessage(
  payload: ContactMessagePayload
): Promise<ContactMessageResponse> {
  const response = await fetch(
    `${BASE_URL}/api/v1/contact-messages`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      result?.message || "Unable to send your message."
    ) as ContactApiError;

    error.fieldErrors = result?.errors;

    throw error;
  }

  return result as ContactMessageResponse;
}