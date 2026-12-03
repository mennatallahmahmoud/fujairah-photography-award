
import { BASE_URL } from "../api";

export type PrivacyPolicyData = {
  id: number;
  title: string;
  image: string | null;
  attachment: string | null;
  category: string | null;
  short: string;
  date: string;
  details: string;
  link: string;
  slug: string | null;
  views: number;
  at_home: string;
};

type PrivacyPolicyResponse = {
  data: PrivacyPolicyData;
};

export async function getPrivacyPolicy(
  locale: "en" | "ar"
): Promise<PrivacyPolicyData> {
  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/award/privacy-policy?lang=en`
      : `${BASE_URL}/api/v1/award/privacy-policy`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch privacy policy: ${response.status}`
    );
  }

  const result: PrivacyPolicyResponse = await response.json();

  if (!result.data) {
    throw new Error("Privacy policy data is missing");
  }

  return result.data;
}
