import axios, {
  AxiosError,
  AxiosInstance,
  InternalAxiosRequestConfig,
} from "axios";
import { useAuthStore } from "@/store";
import { TokenManager } from "./token-manager";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!BASE_URL) {
  throw new Error("NEXT_PUBLIC_API_BASE_URL is not defined");
}

declare module "axios" {
  export interface AxiosRequestConfig {
    skipAuth?: boolean;
  }
}

export const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "X-MERISTEM-PLATFORM": "WEB",
  },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: Error | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve();
    }
  });

  failedQueue = [];
};

axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (config.skipAuth) {
      return config;
    }

    const accessToken = TokenManager.getAccessToken();
    const onboardingToken = TokenManager.getOnboardingToken();

    if (accessToken && !TokenManager.isTokenExpired()) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    } else if (onboardingToken && !TokenManager.isTokenExpired()) {
      config.headers.Authorization = `Bearer ${onboardingToken}`;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      const refreshToken = TokenManager.getRefreshToken();

      if (refreshToken && !isRefreshing) {
        originalRequest._retry = true;

        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then(() => {
              return axiosInstance(originalRequest);
            })
            .catch((err) => {
              return Promise.reject(err);
            });
        }

        isRefreshing = true;

        try {
          const params = new URLSearchParams({
            grant_type: "refresh_token",
            client_id: "mobile-service",
            client_secret: "secret",
            refresh_token: refreshToken,
          });

          const response = await axios.post(
            `${BASE_URL}users/oauth2/token`,
            params.toString(),
            {
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
              },
            }
          );

          const { access_token, refresh_token, expires_in, token_type } =
            response.data;

          TokenManager.setAuthTokens({
            accessToken: access_token,
            refreshToken: refresh_token,
            expiresIn: expires_in,
            tokenType: token_type,
          });

          processQueue(null);
          isRefreshing = false;

          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return axiosInstance(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError as Error);
          isRefreshing = false;

          TokenManager.clearAllTokens();
          useAuthStore.getState().logout();

          if (typeof window !== "undefined") {
            window.location.href = "/sign-in";
          }

          return Promise.reject(refreshError);
        }
      } else {
        // Only redirect when the user was actually authenticated.
        // Requests made with just an onboarding token (e.g. account-unlock flow)
        // have no refresh token — a 401 there should surface as a normal error,
        // not silently send the user back to the sign-in page.
        const wasAuthenticated = !!TokenManager.getRefreshToken();
        if (wasAuthenticated) {
          TokenManager.clearAllTokens();
          useAuthStore.getState().logout();

          if (typeof window !== "undefined") {
            window.location.href = "/sign-in";
          }
        }
      }
    }

    return Promise.reject(error);
  }
);

export interface ApiError {
  message: string;
  status?: number;
  error?: string;
  error_description?: string;
  errors?: unknown[];
}

/**
 * Backend validation failures (e.g. Spring's MethodArgumentNotValidException) put the
 * generic "Method Argument Not Valid..." text in `message` and the actual field-level
 * complaints in `errors` (as strings like "phoneNumber: cannot be less than 1..." or,
 * on some endpoints, `{ field, message }` objects). Prefer those over the generic message
 * so users see what's actually wrong instead of a useless catch-all string.
 */
function formatValidationErrors(errors: unknown[]): string | null {
  const messages = errors
    .map((entry) => {
      if (typeof entry === "string") return entry;
      if (entry && typeof entry === "object" && "message" in entry) {
        const message = (entry as { message?: unknown }).message;
        return typeof message === "string" ? message : null;
      }
      return null;
    })
    .filter((message): message is string => !!message);

  return messages.length > 0 ? messages.join(" ") : null;
}

export const handleApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiError>;

    if (axiosError.response) {
      const data = axiosError.response.data;
      const validationMessage = data?.errors ? formatValidationErrors(data.errors) : null;
      return {
        message:
          validationMessage ||
          data?.message ||
          data?.error_description ||
          data?.error ||
          "An error occurred",
        status: axiosError.response.status,
        error: data?.error,
        error_description: data?.error_description,
        errors: data?.errors,
      };
    }

    if (axiosError.request) {
      return {
        message: "No response from server. Please check your connection.",
      };
    }
  }

  return {
    message:
      error instanceof Error ? error.message : "An unknown error occurred",
  };
};
