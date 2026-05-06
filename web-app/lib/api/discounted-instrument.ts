import { axiosInstance } from "../axios";
import { useAuthStore } from "@/store";
import type {
  DiscountedProductsResponse,
  DiscountedPreviewPayload,
  DiscountedPreviewResponse,
  DiscountedPurchasePayload,
  DiscountedPurchaseResponse,
} from "../types/wealth";

const WEALTH_BASE_URL = process.env.NEXT_PUBLIC_WEALTH_API_BASE_URL;

function resolveCustomerHeaders() {
  const middlewareCustomerId = useAuthStore.getState().user?.middlewareCustomerId;
  return {
    ...(middlewareCustomerId && { "X-MERISTEM-CUSTOMER-ID": middlewareCustomerId }),
  };
}

/**
 * Supported discounted-instrument API prefixes.
 * Both MTLIP and Direct Bid share the same shape, only the URL prefix differs.
 */
export type DiscountedPrefix = "mtlip" | "direct-bid";

function buildApi(prefix: DiscountedPrefix) {
  return {
    /** GET /{prefix}/products — list all T-Bill sub-products */
    async getProducts(): Promise<DiscountedProductsResponse> {
      const response = await axiosInstance.get<DiscountedProductsResponse>(
        `${prefix}/products`,
        { baseURL: WEALTH_BASE_URL },
      );
      return response.data;
    },

    /** POST /{prefix}/preview — preview a purchase */
    async preview(
      payload: DiscountedPreviewPayload,
    ): Promise<DiscountedPreviewResponse> {
      const response = await axiosInstance.post<DiscountedPreviewResponse>(
        `${prefix}/preview`,
        payload,
        { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders() },
      );
      return response.data;
    },

    /** POST /{prefix}/purchase — execute purchase */
    async purchase(
      payload: DiscountedPurchasePayload,
    ): Promise<DiscountedPurchaseResponse> {
      const response = await axiosInstance.post<DiscountedPurchaseResponse>(
        `${prefix}/purchase`,
        payload,
        { baseURL: WEALTH_BASE_URL, headers: resolveCustomerHeaders() },
      );
      return response.data;
    },
  };
}

export const mtlipApi = buildApi("mtlip");
export const directBidApi = buildApi("direct-bid");

/** Resolve the correct API object from a prefix */
export function getDiscountedApi(prefix: DiscountedPrefix) {
  return prefix === "mtlip" ? mtlipApi : directBidApi;
}
