import { BASE_URL } from "../api";

export const TOKEN_KEY = "fpa_access_token";
export const USER_KEY = "fpa_auth_user";
export const AUTH_EVENT = "fpa-auth-changed";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  dob?: string | null;
  nat?: string | number | null;
  gender?: string | null;
  disability?: string | null;
  disabilityNotes?: string | null;
};

export type LoginResponse = {
  message?: string;
  token?: string;
  data?: AuthUser;
};

export type RegisterResponse = {
  message?: string;
  token?: string;
  data?: AuthUser;
};

export type LogoutResponse = {
  message?: string;
};

export type ApiResult<T> = {
  ok: boolean;
  status: number;
  data: T;
};

export type ApiCountry = {
  id: number;
  code: string;
  name: string;
};

export type CountriesResponse = {
  data: ApiCountry[];
  message?: string;
};

export type RegisterPayload = {
  name: string;
  dob: string;
  nat: string | number;
  gender: string;
  country_code: string;
  phone: string;
  email: string;
  password: string;
  pass_file: File;
  disability: string;
  disabilityNotes?: string;
  reg_time: number;
};

export type ForgotPasswordResponse = {
  message?: string;
  errors?: Record<string, string[]>;
};

export type ResetPasswordPayload = {
  email: string;
  otp: string;
  password: string;
};

export type ResetPasswordResponse = {
  message?: string;
  errors?: Record<string, string[]>;
};


async function request<T>(
  endpoint: string,
  options: RequestInit,
): Promise<ApiResult<T>> {
  const response = await fetch(endpoint, options);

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

export function loginRequest(
  email: string,
  password: string,
  lang: "en" | "ar",
) {
  return request<LoginResponse>(
    `${BASE_URL}/api/v1/auth/login?lang=${lang}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
        password,
      }),
    },
  );
}

export function getCountriesRequest(
  lang: "en" | "ar" = "ar",
) {
  return request<CountriesResponse>(
    `${BASE_URL}/api/v1/countries?lang=${lang}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    },
  );
}

export function registerRequest(
  payload: RegisterPayload,
  lang: "en" | "ar",
) {
  const formData = new FormData();

  formData.append("pass_file", payload.pass_file);
  formData.append("name", payload.name.trim());
  formData.append("dob", payload.dob);
  formData.append("nat", String(payload.nat));
  formData.append("gender", payload.gender);
  formData.append("country_code", payload.country_code);
  formData.append("phone", payload.phone.trim());
  formData.append("email", payload.email.trim());
  formData.append("password", payload.password);
  formData.append("disability", payload.disability);
  formData.append("disabilityNotes", payload.disabilityNotes ?? "");
  formData.append("reg_time", String(payload.reg_time));

  return request<RegisterResponse>(
    `${BASE_URL}/api/v1/auth/register?lang=${lang}`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: formData,
    },
  );
}

export function logoutRequest(
  token: string,
  lang: "en" | "ar",
) {
  return request<LogoutResponse>(
    `${BASE_URL}/api/v1/auth/logout?lang=${lang}`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    },
  );
}

export function saveAuthSession(
  token: string,
  user: AuthUser,
) {
  if (typeof window === "undefined") {
    return;
  }

  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));

  notifyAuthChanged();
}

export function notifyAuthChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_EVENT));
  }
}




export function forgotPasswordRequest(
  email: string,
  lang: "en" | "ar",
) {
  return request<ForgotPasswordResponse>(
    `${BASE_URL}/api/v1/auth/forgot-password?lang=${lang}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: email.trim(),
      }),
    },
  );
}

export function resetPasswordRequest(
  payload: ResetPasswordPayload,
  lang: "en" | "ar",
) {
  return request<ResetPasswordResponse>(
    `${BASE_URL}/api/v1/auth/reset-password?lang=${lang}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: payload.email.trim(),
        otp: payload.otp.trim(),
        password: payload.password,
      }),
    },
  );
}