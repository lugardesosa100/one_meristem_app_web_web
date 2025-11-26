import Cookies from "js-cookie";

const TOKEN_KEYS = {
  ACCESS_TOKEN: "access_token",
  REFRESH_TOKEN: "refresh_token",
  ONBOARDING_TOKEN: "onboarding_token",
  TOKEN_EXPIRY: "token_expiry",
} as const;

export interface TokenData {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
  tokenType: string;
}

export class TokenManager {
  private static readonly COOKIE_OPTIONS = {
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
  };

  static setOnboardingToken(token: string, expiresIn: number): void {
    const expiryTime = Date.now() + expiresIn * 1000;

    Cookies.set(TOKEN_KEYS.ONBOARDING_TOKEN, token, {
      ...this.COOKIE_OPTIONS,
      expires: new Date(expiryTime),
    });

    Cookies.set(TOKEN_KEYS.TOKEN_EXPIRY, expiryTime.toString(), {
      ...this.COOKIE_OPTIONS,
      expires: new Date(expiryTime),
    });
  }

  static getOnboardingToken(): string | undefined {
    return Cookies.get(TOKEN_KEYS.ONBOARDING_TOKEN);
  }

  static setAuthTokens(data: TokenData): void {
    const expiryTime = Date.now() + data.expiresIn * 1000;

    Cookies.set(TOKEN_KEYS.ACCESS_TOKEN, data.accessToken, {
      ...this.COOKIE_OPTIONS,
      expires: new Date(expiryTime),
    });

    if (data.refreshToken) {
      Cookies.set(TOKEN_KEYS.REFRESH_TOKEN, data.refreshToken, {
        ...this.COOKIE_OPTIONS,
        expires: 7,
      });
    }

    Cookies.set(TOKEN_KEYS.TOKEN_EXPIRY, expiryTime.toString(), {
      ...this.COOKIE_OPTIONS,
      expires: new Date(expiryTime),
    });
  }

  static getAccessToken(): string | undefined {
    return Cookies.get(TOKEN_KEYS.ACCESS_TOKEN);
  }

  static getRefreshToken(): string | undefined {
    return Cookies.get(TOKEN_KEYS.REFRESH_TOKEN);
  }

  static getTokenExpiry(): number | null {
    const expiry = Cookies.get(TOKEN_KEYS.TOKEN_EXPIRY);
    return expiry ? parseInt(expiry, 10) : null;
  }

  static isTokenExpired(): boolean {
    const expiry = this.getTokenExpiry();
    if (!expiry) return true;
    return Date.now() >= expiry - 30000;
  }

  static clearOnboardingToken(): void {
    Cookies.remove(TOKEN_KEYS.ONBOARDING_TOKEN, { path: "/" });
  }

  static clearAuthTokens(): void {
    Cookies.remove(TOKEN_KEYS.ACCESS_TOKEN, { path: "/" });
    Cookies.remove(TOKEN_KEYS.REFRESH_TOKEN, { path: "/" });
    Cookies.remove(TOKEN_KEYS.TOKEN_EXPIRY, { path: "/" });
  }

  static clearAllTokens(): void {
    this.clearOnboardingToken();
    this.clearAuthTokens();
  }

  static hasValidToken(): boolean {
    const accessToken = this.getAccessToken();
    const onboardingToken = this.getOnboardingToken();
    return accessToken || onboardingToken ? !this.isTokenExpired() : false;
  }
}
