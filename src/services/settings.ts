// import { BASE_URL } from "./api";


// export type SettingsSocial = {
//   facebook: string | null;
//   twitter: string | null;
//   youtube: string | null;
//   linkedin: string | null;
//   instagram: string | null;
//   tiktok: string | null;
//   google: string | null;
// };

// export type SettingsData = {
//   site_name: string;
//   slogan: string | null;
//   location: string | null;
//   keywords: string | null;
//   description: string | null;
//   working_hours: string | null;

//   phone: string | null;
//   phone2: string | null;
//   whats_no: string | null;
//   fax: string | null;
//   email: string | null,

//   location1: string | null;
//   location2: string | null;
//   open_time: string | null;

//   map: string | null;
//   google_map_url: string | null;

//   social: SettingsSocial;

//   logo: string | null;
//   dark_logo: string | null;

//   rating: number | null;
//   num_of_raters: number | null;
//   num_of_visitors: number | null;
// };

// type SettingsResponse = {
//   data: SettingsData;
// };

// export async function getSettings(
//   locale: "en" | "ar",
// ): Promise<SettingsData> {
//   const url =
//     locale === "en"
//       ? `${BASE_URL}/api/v1/settings?lang=en`
//       : `${BASE_URL}/api/v1/settings`;

//   const response = await fetch(url);

//   if (!response.ok) {
//     throw new Error(
//       `Failed to fetch settings: ${response.status}`,
//     );
//   }

//   const result: SettingsResponse =
//     await response.json();

//   return result.data;
// }

import { BASE_URL } from "./api";

export type SettingsSocial = {
  facebook: string | null;
  twitter: string | null;
  youtube: string | null;
  linkedin: string | null;
  instagram: string | null;
  tiktok: string | null;
  google: string | null;
};

export type SettingsData = {
  site_name: string;
  slogan: string | null;
  location: string | null;
  keywords: string | null;
  description: string | null;
  working_hours: string | null;

  phone: string | null;
  phone2: string | null;
  whats_no: string | null;
  fax: string | null;
  email: string | null;

  location1: string | null;
  location2: string | null;
  open_time: string | null;

  map: string | null;
  google_map_url: string | null;

  social: SettingsSocial;

  logo: string | null;
  dark_logo: string | null;

  rating: number | null;
  num_of_raters: number | null;
  num_of_visitors: number | null;
};

type SettingsResponse = {
  data: SettingsData;
};

/* =========================================================
   SETTINGS CACHE
   ========================================================= */

const settingsCache: Partial<
  Record<"en" | "ar", Promise<SettingsData>>
> = {};

/* =========================================================
   GET SETTINGS
   ========================================================= */

export async function getSettings(
  locale: "en" | "ar",
): Promise<SettingsData> {
  if (settingsCache[locale]) {
    return settingsCache[locale]!;
  }

  const url =
    locale === "en"
      ? `${BASE_URL}/api/v1/settings?lang=en`
      : `${BASE_URL}/api/v1/settings`;

  const request = fetch(url)
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(
          `Failed to fetch settings: ${response.status}`,
        );
      }

      const result: SettingsResponse =
        await response.json();

      return result.data;
    })
    .catch((error) => {
      delete settingsCache[locale];
      throw error;
    });

  settingsCache[locale] = request;

  return request;
}